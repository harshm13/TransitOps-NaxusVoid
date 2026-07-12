const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

/**
 * Updates Vehicle and Driver statuses when a trip is dispatched.
 * Rule: Dispatching a trip automatically changes both to 'On Trip'.
 * * @param {String} vehicleId 
 * @param {String} driverId 
 */
exports.setEntitiesOnTrip = async (vehicleId, driverId) => {
    try {
        await Promise.all([
            Vehicle.findByIdAndUpdate(vehicleId, { status: 'On Trip' }),
            Driver.findByIdAndUpdate(driverId, { status: 'On Trip' })
        ]);
    } catch (error) {
        throw new Error(`Failed to update entities to On Trip: ${error.message}`);
    }
};

/**
 * Updates Vehicle and Driver statuses when a trip is completed or cancelled.
 * Rule: Completing or cancelling restores both to 'Available'.
 * * @param {String} vehicleId 
 * @param {String} driverId 
 */
exports.releaseEntitiesFromTrip = async (vehicleId, driverId) => {
    try {
        // Note: We check if the vehicle was retired mid-trip to prevent 
        // accidentally making a retired vehicle 'Available' again.
        const vehicle = await Vehicle.findById(vehicleId);
        const vehicleStatus = vehicle && vehicle.status === 'Retired' ? 'Retired' : 'Available';

        await Promise.all([
            Vehicle.findByIdAndUpdate(vehicleId, { status: vehicleStatus }),
            Driver.findByIdAndUpdate(driverId, { status: 'Available' })
        ]);
    } catch (error) {
        throw new Error(`Failed to release entities from trip: ${error.message}`);
    }
};

/**
 * Updates Vehicle status when active maintenance is created.
 * Rule: Creating an active maintenance record changes vehicle to 'In Shop'.
 * * @param {String} vehicleId 
 */
exports.setVehicleInShop = async (vehicleId) => {
    try {
        await Vehicle.findByIdAndUpdate(vehicleId, { status: 'In Shop' });
    } catch (error) {
        throw new Error(`Failed to set vehicle to In Shop: ${error.message}`);
    }
};

/**
 * Updates Vehicle status when maintenance is closed.
 * Rule: Closing maintenance restores vehicle to 'Available' (unless retired).
 * * @param {String} vehicleId 
 */
exports.releaseVehicleFromShop = async (vehicleId) => {
    try {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new Error('Vehicle not found');

        // Only revert to Available if it wasn't retired while in the shop
        if (vehicle.status !== 'Retired') {
            vehicle.status = 'Available';
            await vehicle.save();
        }
    } catch (error) {
        throw new Error(`Failed to release vehicle from shop: ${error.message}`);
    }
};