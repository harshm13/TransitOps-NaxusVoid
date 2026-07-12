const Vehicle = require('../models/Vehicle');

// @desc    Create a new vehicle
// @route   POST /api/vehicles
// @access  Private (Fleet Manager)
exports.createVehicle = async (req, res) => {
    try {
        const { 
            registrationNumber, 
            vehicleName, 
            model, 
            manufacturer,
            vehicleType, 
            maximumLoadCapacity, 
            odometer, 
            acquisitionCost, 
            status 
        } = req.body;

        // Rule: The vehicle registration number must be unique
        const existingVehicle = await Vehicle.findOne({ registrationNumber: registrationNumber.toUpperCase() });
        if (existingVehicle) {
            return res.status(400).json({ success: false, message: 'Vehicle registration number already exists.' });
        }

        const vehicle = new Vehicle({
            registrationNumber: registrationNumber.toUpperCase(),
            vehicleName,
            model: model || "",
            manufacturer: manufacturer || "",
            vehicleType,
            maximumLoadCapacity,
            odometer: odometer || 0,
            acquisitionCost,
            status: status || 'Available' 
        });

        await vehicle.save();
        res.status(201).json({ success: true, data: vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get all vehicles (with optional status filtering)
// @route   GET /api/vehicles
// @access  Private
exports.getVehicles = async (req, res) => {
    try {
        const filter = req.query.status ? { status: req.query.status } : {};
        const vehicles = await Vehicle.find(filter);
        res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get available vehicles
// @route   GET /api/vehicles/available
// @access  Private
exports.getAvailableVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ status: 'Available' });
        res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get vehicles in shop
// @route   GET /api/vehicles/in-shop
// @access  Private
exports.getVehiclesInShop = async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ status: 'In Shop' });
        res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get retired vehicles
// @route   GET /api/vehicles/retired
// @access  Private
exports.getRetiredVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find({ status: 'Retired' });
        res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update vehicle status
// @route   PATCH /api/vehicles/:id/status
// @access  Private
exports.updateVehicleStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) {
            return res.status(400).json({ success: false, message: 'Status is required.' });
        }
        const vehicle = await Vehicle.findByIdAndUpdate(
            req.params.id, 
            { status }, 
            { new: true, runValidators: true }
        );
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update vehicle odometer
// @route   PATCH /api/vehicles/:id/odometer
// @access  Private
exports.updateOdometer = async (req, res) => {
    try {
        const { odometer } = req.body;
        if (odometer === undefined || odometer < 0) {
            return res.status(400).json({ success: false, message: 'Valid odometer reading is required.' });
        }
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        if (odometer < vehicle.odometer) {
            return res.status(400).json({ success: false, message: 'New odometer reading cannot be less than the current value.' });
        }
        vehicle.odometer = odometer;
        await vehicle.save();
        res.status(200).json({ success: true, data: vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Get single vehicle by ID
// @route   GET /api/vehicles/:id
// @access  Private
exports.getVehicleById = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }
        res.status(200).json({ success: true, data: vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Update vehicle details
// @route   PUT /api/vehicles/:id
// @access  Private (Fleet Manager)
exports.updateVehicle = async (req, res) => {
    try {
        const { registrationNumber } = req.body;

        if (registrationNumber) {
            const existingVehicle = await Vehicle.findOne({ registrationNumber: registrationNumber.toUpperCase() });
            if (existingVehicle && existingVehicle._id.toString() !== req.params.id) {
                return res.status(400).json({ success: false, message: 'Registration number already in use by another vehicle.' });
            }
        }

        const vehicle = await Vehicle.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );

        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }

        res.status(200).json({ success: true, message: 'Vehicle updated successfully.', data: vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

// @desc    Retire a vehicle (Soft Delete)
// @route   DELETE /api/vehicles/:id
// @access  Private (Fleet Manager)
exports.deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({ success: false, message: 'Vehicle not found' });
        }

        vehicle.status = 'Retired';
        await vehicle.save();

        res.status(200).json({ success: true, message: 'Vehicle status updated to Retired successfully.', vehicle });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};