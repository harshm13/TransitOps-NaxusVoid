const Driver = require("../models/Driver");

/**
 * @desc    Create Driver
 * @route   POST /api/drivers
 * @access  Private
 */
exports.createDriver = async (req, res) => {
  try {
    const {
      name,
      licenseNumber,
      licenseCategory,
      licenseExpiryDate,
      contactNumber,
      safetyScore,
      status,
    } = req.body;

    if (
      !name ||
      !licenseNumber ||
      !licenseCategory ||
      !licenseExpiryDate ||
      !contactNumber
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const existingDriver = await Driver.findOne({ licenseNumber });

    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: "Driver with this license already exists.",
      });
    }

    const driver = await Driver.create({
      name,
      licenseNumber,
      licenseCategory,
      licenseExpiryDate,
      contactNumber,
      safetyScore: safetyScore || 100,
      status: status || "Available",
    });

    res.status(201).json({
      success: true,
      message: "Driver created successfully.",
      data: driver,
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
 * @desc    Get All Drivers
 * @route   GET /api/drivers
 * @access  Private
 */
exports.getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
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
 * @desc    Get Driver By ID
 * @route   GET /api/drivers/:id
 * @access  Private
 */
exports.getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: driver,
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
 * @desc    Update Driver
 * @route   PUT /api/drivers/:id
 * @access  Private
 */
exports.updateDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    const updatedDriver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Driver updated successfully.",
      data: updatedDriver,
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
 * @desc    Delete Driver
 * @route   DELETE /api/drivers/:id
 * @access  Private
 */
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found.",
      });
    }

    if (driver.status === "On Trip") {
      return res.status(400).json({
        success: false,
        message: "Driver is currently on a trip.",
      });
    }

    await driver.deleteOne();

    res.status(200).json({
      success: true,
      message: "Driver deleted successfully."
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
 * @desc    Get Available Drivers
 * @route   GET /api/drivers/available/list
 * @access  Private
 */
exports.getAvailableDrivers = async (req, res) => {
  try {
    const today = new Date();

    const drivers = await Driver.find({
      status: "Available",
      licenseExpiryDate: { $gte: today },
    });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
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
 * @desc    Get Suspended Drivers
 * @route   GET /api/drivers/suspended/list
 * @access  Private
 */
exports.getSuspendedDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ status: "Suspended" });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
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
 * @desc    Get Drivers with Expiring/Expired Licenses (Next 30 Days)
 * @route   GET /api/drivers/license-expiry
 * @access  Private
 */
exports.getLicenseExpiryDrivers = async (req, res) => {
  try {
    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    const drivers = await Driver.find({
      licenseExpiryDate: { $lte: next30Days },
    }).sort({ licenseExpiryDate: 1 });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers,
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
 * @desc    Update Driver Status (Direct route patching)
 * @route   PATCH /api/drivers/:id/status
 * @access  Private
 */
exports.updateDriverStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required."
      });
    }

    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found."
      });
    }

    driver.status = status;
    await driver.save();

    res.status(200).json({
      success: true,
      message: "Driver status updated successfully.",
      data: driver
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
