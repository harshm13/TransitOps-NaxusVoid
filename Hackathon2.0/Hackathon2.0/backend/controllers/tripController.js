const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

// @desc    Create a new trip (Draft status)
// @route   POST /api/trips
// @access  Private (Driver/Fleet Manager)
exports.createTrip = async (req, res) => {
    try {
        const { source, destination, vehicle, driver, cargoWeight, plannedDistance } = req.body;

        const selectedVehicle = await Vehicle.findById(vehicle);
        const selectedDriver = await Driver.findById(driver);

        if (!selectedVehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
        if (!selectedDriver) return res.status(404).json({ success: false, message: 'Driver not found' });

        // Rule: Cargo Weight must not exceed vehicle's max capacity
        if (cargoWeight > selectedVehicle.maximumLoadCapacity) {
            return res.status(400).json({ 
                success: false,
                message: `Cargo weight exceeds vehicle capacity of ${selectedVehicle.maximumLoadCapacity}kg` 
            });
        }

        // Rule: Vehicle cannot be Retired, In Shop, or On Trip
        if (['Retired', 'In Shop', 'On Trip'].includes(selectedVehicle.status)) {
            return res.status(400).json({ 
                success: false,
                message: `Vehicle cannot be assigned. Current status: ${selectedVehicle.status}` 
            });
        }

        // Rule: Driver cannot be Suspended, On Trip, or have an expired license
        if (['Suspended', 'On Trip'].includes(selectedDriver.status)) {
            return res.status(400).json({ 
                success: false,
                message: `Driver cannot be assigned. Current status: ${selectedDriver.status}` 
            });
        }
        
        if (new Date(selectedDriver.licenseExpiryDate) < new Date()) {
            return res.status(400).json({ success: false, message: 'Driver license has expired.' });
        }

        const trip = new Trip({
            source,
            destination,
            vehicle,
            driver,
            cargoWeight,
            plannedDistance,
            startOdometer: selectedVehicle.odometer, // Required schema field
            status: 'Draft',
            createdBy: req.user ? req.user._id : null
        });

        await trip.save();
        res.status(201).json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get all trips
// @route   GET /api/trips
// @access  Private
exports.getTrips = async (req, res) => {
    try {
        const trips = await Trip.find().populate('vehicle').populate('driver');
        res.status(200).json({ success: true, count: trips.length, data: trips });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get active trips
// @route   GET /api/trips/active
// @access  Private
exports.getActiveTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ status: 'Dispatched' }).populate('vehicle').populate('driver');
        res.status(200).json({ success: true, count: trips.length, data: trips });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get completed trips
// @route   GET /api/trips/completed
// @access  Private
exports.getCompletedTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ status: 'Completed' }).populate('vehicle').populate('driver');
        res.status(200).json({ success: true, count: trips.length, data: trips });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get pending trips
// @route   GET /api/trips/pending
// @access  Private
exports.getPendingTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ status: 'Draft' }).populate('vehicle').populate('driver');
        res.status(200).json({ success: true, count: trips.length, data: trips });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Dispatch a trip
// @route   PATCH /api/trips/:id/dispatch
// @access  Private
exports.dispatchTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        if (trip.status !== 'Draft') {
            return res.status(400).json({ success: false, message: 'Only Draft trips can be dispatched' });
        }

        // Rule: Dispatching automatically changes vehicle and driver status to 'On Trip'
        await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'On Trip' });
        await Driver.findByIdAndUpdate(trip.driver, { status: 'On Trip' });

        trip.status = 'Dispatched';
        trip.dispatchDate = new Date();
        await trip.save();

        res.status(200).json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Complete a trip
// @route   PATCH /api/trips/:id/complete
// @access  Private
exports.completeTrip = async (req, res) => {
    try {
        const { finalOdometer, fuelConsumed, actualDistance, revenue } = req.body; 

        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        if (trip.status !== 'Dispatched') {
            return res.status(400).json({ success: false, message: 'Only Dispatched trips can be completed' });
        }

        const computedOdometer = finalOdometer || (trip.startOdometer + (actualDistance || trip.plannedDistance));

        // Rule: Completing automatically changes vehicle and driver status back to 'Available'
        await Vehicle.findByIdAndUpdate(trip.vehicle, { 
            status: 'Available',
            odometer: computedOdometer
        });
        await Driver.findByIdAndUpdate(trip.driver, { status: 'Available' });

        trip.status = 'Completed';
        trip.endOdometer = computedOdometer;
        trip.actualDistance = actualDistance || (computedOdometer - trip.startOdometer);
        trip.fuelUsed = fuelConsumed || 0; // Fixed: Align with 'fuelUsed' on schema
        trip.revenue = revenue || 0;
        trip.completionDate = new Date();
        
        await trip.save();

        res.status(200).json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Cancel a trip
// @route   PATCH /api/trips/:id/cancel
// @access  Private
exports.cancelTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });

        if (['Completed', 'Cancelled'].includes(trip.status)) {
            return res.status(400).json({ success: false, message: 'Cannot cancel a completed or already cancelled trip' });
        }

        // Rule: Cancelling a dispatched trip restores vehicle and driver to 'Available'
        if (trip.status === 'Dispatched') {
            await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'Available' });
            await Driver.findByIdAndUpdate(trip.driver, { status: 'Available' });
        }

        trip.status = 'Cancelled';
        trip.cancellationReason = req.body.cancellationReason || "No reason provided";
        await trip.save();

        res.status(200).json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get single trip by ID
// @route   GET /api/trips/:id
// @access  Private
exports.getTripById = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id).populate('vehicle').populate('driver');
        if (!trip) {
            return res.status(404).json({ success: false, message: 'Trip not found' });
        }
        res.status(200).json({ success: true, data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update Trip
// @route   PUT /api/trips/:id
// @access  Private
exports.updateTrip = async (req, res) => {
    try {
        const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!trip) {
            return res.status(404).json({ success: false, message: 'Trip not found' });
        }
        res.status(200).json({ success: true, message: 'Trip updated successfully.', data: trip });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Delete Trip
// @route   DELETE /api/trips/:id
// @access  Private
exports.deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);
        if (!trip) {
            return res.status(404).json({ success: false, message: 'Trip not found' });
        }
        await trip.deleteOne();
        res.status(200).json({ success: true, message: 'Trip deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};
