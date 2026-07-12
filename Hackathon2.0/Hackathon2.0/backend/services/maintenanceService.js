const Maintenance = require('../models/Maintenance');
const statusManager = require('../utils/statusManager');

/**
 * Creates a new maintenance record and updates vehicle status.
 * @param {Object} maintenanceData - Data containing vehicle, serviceType, description, etc.
 * @returns {Object} The saved maintenance document
 */
exports.createMaintenanceRecord = async (maintenanceData) => {
    try {
        const { vehicle, serviceType, description, reportedBy } = maintenanceData;

        const maintenance = new Maintenance({
            vehicle,
            serviceType,
            description,
            reportedBy,
            status: 'Active'
        });

        await maintenance.save();

        // Hackathon Rule: Creating an active maintenance record automatically changes vehicle status to 'In Shop' [cite: 54]
        await statusManager.setVehicleInShop(vehicle);

        return maintenance;
    } catch (error) {
        throw new Error(`Failed to create maintenance record: ${error.message}`);
    }
};

/**
 * Closes an active maintenance record, finalizes costs, and releases the vehicle.
 * @param {String} maintenanceId - The ID of the maintenance document
 * @param {Object} updateData - Data containing the final cost and optional endDate
 * @returns {Object} The updated maintenance document
 */
exports.closeMaintenanceRecord = async (maintenanceId, updateData) => {
    try {
        const { cost, endDate } = updateData;

        const maintenance = await Maintenance.findById(maintenanceId);
        
        if (!maintenance) {
            throw new Error('Maintenance record not found');
        }

        if (maintenance.status === 'Closed') {
            throw new Error('Maintenance is already closed');
        }

        // Finalize the maintenance details
        maintenance.status = 'Closed';
        maintenance.cost = cost || 0; // Essential for Operational Cost calculations
        maintenance.endDate = endDate || new Date();

        await maintenance.save();

        // Hackathon Rule: Closing maintenance restores the vehicle to 'Available' (unless retired) [cite: 55]
        await statusManager.releaseVehicleFromShop(maintenance.vehicle);

        return maintenance;
    } catch (error) {
        throw new Error(`Failed to close maintenance record: ${error.message}`);
    }
};

/**
 * Retrieves all maintenance records, populated with vehicle details.
 * @param {Object} filter - Optional filters (e.g., { status: 'Active' })
 * @returns {Array} Array of maintenance records
 */
exports.getAllMaintenanceRecords = async (filter = {}) => {
    try {
        // Populating the vehicle data so the frontend Table.jsx can display the Registration Number
        return await Maintenance.find(filter)
            .populate('vehicle', 'registrationNumber nameModel status')
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });
    } catch (error) {
        throw new Error(`Failed to fetch maintenance records: ${error.message}`);
    }
};

/**
 * Retrieves the maintenance history for a specific vehicle.
 * @param {String} vehicleId 
 * @returns {Array} Array of maintenance records for the vehicle
 */
exports.getVehicleMaintenanceHistory = async (vehicleId) => {
    try {
        return await Maintenance.find({ vehicle: vehicleId })
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });
    } catch (error) {
        throw new Error(`Failed to fetch vehicle maintenance history: ${error.message}`);
    }
};