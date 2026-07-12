const Maintenance = require("../models/Maintenance");
const Vehicle = require("../models/Vehicle");

/**
 * @desc    Create Maintenance Record
 * @route   POST /api/maintenance
 * @access  Private
 */
exports.createMaintenance = async (req, res) => {
    try {
        const {
            vehicle,
            maintenanceType, // Maps to serviceType
            description,
            cost,
            scheduledDate   // Maps to startDate
        } = req.body;

        if (!vehicle || !maintenanceType || cost === undefined) {
            return res.status(400).json({
                success: false,
                message: "Vehicle, maintenance type, and cost are required."
            });
        }

        const vehicleData = await Vehicle.findById(vehicle);

        if (!vehicleData) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found."
            });
        }

        if (vehicleData.status === "Retired") {
            return res.status(400).json({
                success: false,
                message: "Retired vehicle cannot be maintained."
            });
        }

        const maintenance = await Maintenance.create({
            vehicle,
            serviceType: maintenanceType, 
            description,
            cost,
            startDate: scheduledDate || Date.now(),
            status: "Active" // Correct enum property for non-closed logs
        });

        // Automatically move vehicle to In Shop
        vehicleData.status = "In Shop";
        await vehicleData.save();

        res.status(201).json({
            success: true,
            message: "Maintenance record created successfully.",
            data: maintenance
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });
    }
};

/**
 * @desc    Get All Maintenance Records
 * @route   GET /api/maintenance
 * @access  Private
 */
exports.getMaintenanceRecords = async (req, res) => {
    try {
        const maintenance = await Maintenance.find()
            .populate("vehicle", "registrationNumber vehicleName")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: maintenance.length,
            data: maintenance
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Get Maintenance By ID
 * @route   GET /api/maintenance/:id
 * @access  Private
 */
exports.getMaintenanceById = async (req, res) => {
    try {
        const maintenance = await Maintenance.findById(req.params.id)
            .populate("vehicle");

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: "Maintenance record not found."
            });
        }

        res.status(200).json({
            success: true,
            data: maintenance
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Update Maintenance Record
 * @route   PUT /api/maintenance/:id
 * @access  Private
 */
exports.updateMaintenance = async (req, res) => {
    try {
        const maintenance = await Maintenance.findById(req.params.id);

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: "Maintenance record not found."
            });
        }

        const updateFields = { ...req.body };
        if (req.body.maintenanceType) {
            updateFields.serviceType = req.body.maintenanceType;
        }
        if (req.body.scheduledDate) {
            updateFields.startDate = req.body.scheduledDate;
        }

        const updated = await Maintenance.findByIdAndUpdate(
            req.params.id,
            updateFields,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Maintenance updated successfully.",
            data: updated
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Close Maintenance
 * @route   PATCH /api/maintenance/:id/close
 * @access  Private
 */
exports.closeMaintenance = async (req, res) => {
    try {
        const maintenance = await Maintenance.findById(req.params.id);

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: "Maintenance record not found."
            });
        }

        if (maintenance.status === "Closed") {
            return res.status(400).json({
                success: false,
                message: "Maintenance is already closed."
            });
        }

        maintenance.status = "Closed";
        maintenance.endDate = new Date();

        await maintenance.save();

        const vehicle = await Vehicle.findById(maintenance.vehicle);

        if (vehicle && vehicle.status !== "Retired") {
            vehicle.status = "Available";
            await vehicle.save();
        }

        res.status(200).json({
            success: true,
            message: "Maintenance closed successfully.",
            data: maintenance
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Delete Maintenance Record
 * @route   DELETE /api/maintenance/:id
 * @access  Private
 */
exports.deleteMaintenance = async (req, res) => {
    try {
        const maintenance = await Maintenance.findById(req.params.id);

        if (!maintenance) {
            return res.status(404).json({
                success: false,
                message: "Maintenance record not found."
            });
        }

        await maintenance.deleteOne();

        res.status(200).json({
            success: true,
            message: "Maintenance record deleted successfully."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Get Open Maintenance Records
 * @route   GET /api/maintenance/open
 * @access  Private
 */
exports.getOpenMaintenance = async (req, res) => {
    try {
        const records = await Maintenance.find({
            status: "Active"
        }).populate("vehicle", "registrationNumber vehicleName");

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/**
 * @desc    Get Closed Maintenance Records
 * @route   GET /api/maintenance/closed
 * @access  Private
 */
exports.getClosedMaintenance = async (req, res) => {
    try {
        const records = await Maintenance.find({
            status: "Closed"
        }).populate("vehicle", "registrationNumber vehicleName");

        res.status(200).json({
            success: true,
            count: records.length,
            data: records
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
