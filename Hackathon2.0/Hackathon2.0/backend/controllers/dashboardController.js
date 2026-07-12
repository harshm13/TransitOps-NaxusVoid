const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");
const Trip = require("../models/Trip");
const Maintenance = require("../models/Maintenance");

/**
 * @desc    Get Dashboard Overview
 * @route   GET /api/dashboard
 * @access  Private
 */
exports.getDashboard = async (req, res) => {
  try {
    const [
      totalVehicles,
      availableVehicles,
      activeVehicles,
      maintenanceVehicles,
      retiredVehicles,

      totalDrivers,
      availableDrivers,
      activeDrivers,
      suspendedDrivers,

      activeTrips,
      pendingTrips,
      completedTrips,
      cancelledTrips,

      openMaintenance,
      completedMaintenance,
    ] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: "Available" }),
      Vehicle.countDocuments({ status: "On Trip" }),
      Vehicle.countDocuments({ status: "In Shop" }),
      Vehicle.countDocuments({ status: "Retired" }),

      Driver.countDocuments(),
      Driver.countDocuments({ status: "Available" }),
      Driver.countDocuments({ status: "On Trip" }),
      Driver.countDocuments({ status: "Suspended" }),

      Trip.countDocuments({ status: "Dispatched" }),
      Trip.countDocuments({ status: "Draft" }),
      Trip.countDocuments({ status: "Completed" }),
      Trip.countDocuments({ status: "Cancelled" }),

      Maintenance.countDocuments({ status: "Active" }), // Fixed: 'Open' -> 'Active' to match Schema!
      Maintenance.countDocuments({ status: "Closed" }),
    ]);

    const fleetUtilization =
      totalVehicles === 0
        ? 0
        : Number(
            ((activeVehicles / totalVehicles) * 100).toFixed(2)
          );

    res.status(200).json({
      success: true,

      dashboard: {
        vehicles: {
          total: totalVehicles,
          available: availableVehicles,
          onTrip: activeVehicles,
          inShop: maintenanceVehicles,
          retired: retiredVehicles,
        },

        drivers: {
          total: totalDrivers,
          available: availableDrivers,
          onTrip: activeDrivers,
          suspended: suspendedDrivers,
        },

        trips: {
          active: activeTrips,
          pending: pendingTrips,
          completed: completedTrips,
          cancelled: cancelledTrips,
        },

        maintenance: {
          open: openMaintenance,
          closed: completedMaintenance,
        },

        fleetUtilization,
      },
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
    });
  }
};

/**
 * @desc    Recent Trips
 * @route   GET /api/dashboard/recent-trips
 * @access  Private
 */
exports.getRecentTrips = async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate("vehicle", "registrationNumber vehicleName")
      .populate("driver", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch recent trips",
    });
  }
};

/**
 * @desc    Recent Maintenance Logs
 * @route   GET /api/dashboard/recent-maintenance
 * @access  Private
 */
exports.getRecentMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.find()
      .populate("vehicle", "registrationNumber vehicleName")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: maintenance.length,
      data: maintenance,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch maintenance logs",
    });
  }
};

/**
 * @desc    License Expiry Alerts
 * @route   GET /api/dashboard/license-alerts
 * @access  Private
 */
exports.getLicenseAlerts = async (req, res) => {
  try {
    const today = new Date();

    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    const drivers = await Driver.find({
      licenseExpiryDate: {
        $gte: today,
        $lte: next30Days,
      },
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
      message: "Unable to fetch license alerts",
    });
  }
};

/**
 * @desc    Vehicles Currently Available For Dispatch
 * @route   GET /api/dashboard/dispatch-ready
 * @access  Private
 */
exports.getDispatchReady = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({
      status: "Available",
    }).select("registrationNumber vehicleName vehicleType");

    const drivers = await Driver.find({
      status: "Available",
      licenseExpiryDate: {
        $gte: new Date(),
      },
    }).select("name licenseNumber");

    res.status(200).json({
      success: true,
      data: {
        vehicles,
        drivers,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch dispatch resources",
    });
  }
};
