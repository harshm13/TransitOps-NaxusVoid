const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const statusManager = require('../utils/statusManager');
const { 
    isValidCargoWeight, 
    isAvailableForDispatch, 
    isLicenseExpired 
} = require('../utils/validators');

/**
 * Creates a new trip in 'Draft' status, applying mandatory business rules.
 * @param {Object} tripData 
 * @returns {Object} The saved trip document
 */
exports.createTrip = async (tripData) => {
    try {
        const { source, destination, vehicle, driver, cargoWeight, plannedDistance } = tripData;

        const selectedVehicle = await Vehicle.findById(vehicle);
        const selectedDriver = await Driver.findById(driver);

        if (!selectedVehicle) throw new Error('Vehicle not found');
        if (!selectedDriver) throw new Error('Driver not found');

        // Hackathon Rule: Cargo Weight must not exceed vehicle's max capacity
        if (!isValidCargoWeight(cargoWeight, selectedVehicle.maxLoadCapacity)) {
            throw new Error(`Cargo weight exceeds vehicle capacity of ${selectedVehicle.maxLoadCapacity}kg`);
        }

        // Hackathon Rule: Retired or In Shop vehicles, or vehicles On Trip cannot be assigned
        if (!isAvailableForDispatch(selectedVehicle.status)) {
            throw new Error(`Vehicle is not available for dispatch. Current status: ${selectedVehicle.status}`);
        }

        // Hackathon Rule: Suspended, On Trip drivers, or expired licenses cannot be assigned
        if (!isAvailableForDispatch(selectedDriver.status)) {
            throw new Error(`Driver is not available for dispatch. Current status: ${selectedDriver.status}`);
        }
        
        if (isLicenseExpired(selectedDriver.licenseExpiryDate)) {
            throw new Error('Driver license has expired and cannot be assigned to a trip.');
        }

        const trip = new Trip({
            source,
            destination,
            vehicle,
            driver,
            cargoWeight,
            plannedDistance,
            status: 'Draft'
        });

        return await trip.save();
    } catch (error) {
        throw new Error(`Failed to create trip: ${error.message}`);
    }
};

/**
 * Retrieves all trips with optional filtering, populated with vehicle/driver data.
 * @param {Object} filter 
 * @returns {Array} 
 */
exports.getAllTrips = async (filter = {}) => {
    try {
        return await Trip.find(filter)
            .populate('vehicle', 'registrationNumber nameModel status type')
            .populate('driver', 'name licenseNumber contactNumber status')
            .sort({ createdAt: -1 });
    } catch (error) {
        throw new Error(`Failed to fetch trips: ${error.message}`);
    }
};

/**
 * Dispatches a draft trip, updating vehicle and driver statuses automatically.
 * @param {String} tripId 
 * @returns {Object} 
 */
exports.dispatchTrip = async (tripId) => {
    try {
        const trip = await Trip.findById(tripId);
        if (!trip) throw new Error('Trip not found');

        if (trip.status !== 'Draft') {
            throw new Error('Only Draft trips can be dispatched');
        }

        // Hackathon Rule: Dispatching changes both vehicle and driver status to 'On Trip'
        await statusManager.setEntitiesOnTrip(trip.vehicle, trip.driver);

        trip.status = 'Dispatched';
        return await trip.save();
    } catch (error) {
        throw new Error(`Failed to dispatch trip: ${error.message}`);
    }
};

/**
 * Completes a dispatched trip, logging final data and releasing entities.
 * @param {String} tripId 
 * @param {Object} completionData - Includes finalOdometer and fuelConsumed
 * @returns {Object}
 */
exports.completeTrip = async (tripId, completionData) => {
    try {
        const { finalOdometer, fuelConsumed } = completionData;

        const trip = await Trip.findById(tripId);
        if (!trip) throw new Error('Trip not found');

        if (trip.status !== 'Dispatched') {
            throw new Error('Only Dispatched trips can be completed');
        }

        // Hackathon Rule: Completing a trip restores both to 'Available'
        await statusManager.releaseEntitiesFromTrip(trip.vehicle, trip.driver);

        // Update the vehicle's odometer based on the completion data
        if (finalOdometer) {
            await Vehicle.findByIdAndUpdate(trip.vehicle, { odometer: finalOdometer });
        }

        trip.status = 'Completed';
        trip.fuelConsumed = fuelConsumed || 0;
        
        return await trip.save();
    } catch (error) {
        throw new Error(`Failed to complete trip: ${error.message}`);
    }
};

/**
 * Cancels a trip safely, rolling back statuses if it was already dispatched.
 * @param {String} tripId 
 * @returns {Object}
 */
exports.cancelTrip = async (tripId) => {
    try {
        const trip = await Trip.findById(tripId);
        if (!trip) throw new Error('Trip not found');

        if (['Completed', 'Cancelled'].includes(trip.status)) {
            throw new Error('Cannot cancel a completed or already cancelled trip');
        }

        // Hackathon Rule: Cancelling a dispatched trip restores vehicle and driver to Available
        if (trip.status === 'Dispatched') {
            await statusManager.releaseEntitiesFromTrip(trip.vehicle, trip.driver);
        }

        trip.status = 'Cancelled';
        return await trip.save();
    } catch (error) {
        throw new Error(`Failed to cancel trip: ${error.message}`);
    }
};