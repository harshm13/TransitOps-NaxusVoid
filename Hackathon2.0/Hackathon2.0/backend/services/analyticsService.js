const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const Maintenance = require('../models/Maintenance');
const Expense = require('../models/Expense');

const calculateFuelEfficiency = require('../utils/fuelEfficiency');
const calculateROI = require('../utils/calculateROI');

/**
 * Get core Dashboard KPIs
 * @returns {Object} Dashboard metrics
 */
exports.getDashboardKPIs = async () => {
    try {
        // Run database queries concurrently for performance
        const [
            totalActiveVehicles,
            availableVehicles,
            vehiclesInShop,
            vehiclesOnTrip,
            pendingTrips,
            activeTrips,
            driversOnDuty
        ] = await Promise.all([
            Vehicle.countDocuments({ status: { $ne: 'Retired' } }), // Active means not retired
            Vehicle.countDocuments({ status: 'Available' }),
            Vehicle.countDocuments({ status: 'In Shop' }),
            Vehicle.countDocuments({ status: 'On Trip' }),
            Trip.countDocuments({ status: 'Draft' }),
            Trip.countDocuments({ status: 'Dispatched' }),
            // Assuming "On Duty" means drivers who are currently driving
            Driver.countDocuments({ status: 'On Trip' }) 
        ]);

        // Calculate Fleet Utilization (%) -> (Vehicles on Trip / Total Non-Retired Vehicles)
        let fleetUtilization = 0;
        if (totalActiveVehicles > 0) {
            fleetUtilization = Math.round((vehiclesOnTrip / totalActiveVehicles) * 100);
        }

        return {
            activeVehicles: totalActiveVehicles,
            availableVehicles,
            vehiclesInMaintenance: vehiclesInShop,
            activeTrips,
            pendingTrips,
            driversOnDuty,
            fleetUtilization: `${fleetUtilization}%`
        };
    } catch (error) {
        throw new Error(`Error fetching dashboard KPIs: ${error.message}`);
    }
};

/**
 * Get detailed analytics for a specific vehicle (ROI, Operational Cost, Fuel Efficiency)
 * @param {String} vehicleId 
 * @returns {Object} Vehicle analytics report
 */
exports.getVehicleAnalytics = async (vehicleId) => {
    try {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new Error('Vehicle not found');

        // 1. Calculate Total Maintenance Costs
        const maintenanceRecords = await Maintenance.find({ vehicle: vehicleId, status: 'Closed' });
        const totalMaintenanceCost = maintenanceRecords.reduce((sum, record) => sum + record.cost, 0);

        // 2. Calculate Total Fuel & Expense Costs
        const expenses = await Expense.find({ vehicle: vehicleId });
        const totalFuelAndExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        
        // Find total fuel consumed specifically (assuming expenseType 'Fuel' exists or we extract from a FuelLog model)
        // Note: Adjust this logic if you end up using a separate FuelLog.js model instead of Expense.js
        const fuelConsumed = expenses
            .filter(exp => exp.expenseType === 'Fuel' || exp.description.toLowerCase().includes('fuel'))
            .reduce((sum, exp) => sum + (exp.liters || 0), 0); // Assuming you added a 'liters' field to Expenses

        // 3. Calculate Distance and Revenue from Completed Trips
        const completedTrips = await Trip.find({ vehicle: vehicleId, status: 'Completed' });
        const totalDistance = completedTrips.reduce((sum, trip) => sum + trip.plannedDistance, 0);
        
        // Note: The hackathon doc doesn't explicitly define how Revenue is tracked. 
        // We will mock a flat rate of $2.50 per unit of distance for the ROI calculation.
        const REVENUE_PER_DISTANCE_UNIT = 2.50; 
        const estimatedRevenue = totalDistance * REVENUE_PER_DISTANCE_UNIT;

        // 4. Calculate Final Metrics using Utilities
        const operationalCost = totalMaintenanceCost + totalFuelAndExpenses;
        const fuelEfficiency = calculateFuelEfficiency(totalDistance, fuelConsumed);
        const roi = calculateROI(estimatedRevenue, totalMaintenanceCost, totalFuelAndExpenses, vehicle.acquisitionCost);

        return {
            vehicleId: vehicle._id,
            registrationNumber: vehicle.registrationNumber,
            totalDistanceTraveled: totalDistance,
            operationalCost,
            fuelEfficiency,
            vehicleROI: `${roi}%`,
            breakdown: {
                maintenanceCost: totalMaintenanceCost,
                otherExpenses: totalFuelAndExpenses,
                estimatedRevenue
            }
        };
    } catch (error) {
        throw new Error(`Error calculating vehicle analytics: ${error.message}`);
    }
};

/**
 * Get Fleet-wide Financial Analytics
 * @returns {Array} Array of analytics for all active vehicles
 */
exports.getFleetAnalytics = async () => {
    try {
        const vehicles = await Vehicle.find({ status: { $ne: 'Retired' } });
        
        // Process analytics for every vehicle concurrently
        const fleetData = await Promise.all(
            vehicles.map(vehicle => this.getVehicleAnalytics(vehicle._id))
        );

        return fleetData;
    } catch (error) {
        throw new Error(`Error fetching fleet analytics: ${error.message}`);
    }
};