// backend/controllers/analyticsController.js

const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");
const Trip = require("../models/Trip");
const Maintenance = require("../models/Maintenance");
const FuelLog = require("../models/FuelLog");
const Expense = require("../models/Expense");

/**
 * Dashboard KPIs
 */
exports.getDashboardAnalytics = async (req, res) => {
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
      activeTrips,
      pendingTrips,
      completedTrips,
    ] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: "Available" }),
      Vehicle.countDocuments({ status: "On Trip" }),
      Vehicle.countDocuments({ status: "In Shop" }),
      Vehicle.countDocuments({ status: "Retired" }),

      Driver.countDocuments(),
      Driver.countDocuments({ status: "Available" }),
      Driver.countDocuments({ status: "On Trip" }),

      Trip.countDocuments({ status: "Dispatched" }),
      Trip.countDocuments({ status: "Draft" }),
      Trip.countDocuments({ status: "Completed" }),
    ]);

    const fleetUtilization =
      totalVehicles === 0
        ? 0
        : ((activeVehicles / totalVehicles) * 100).toFixed(2);

    res.status(200).json({
      success: true,
      data: {
        vehicles: {
          total: totalVehicles,
          available: availableVehicles,
          active: activeVehicles,
          maintenance: maintenanceVehicles,
          retired: retiredVehicles,
        },

        drivers: {
          total: totalDrivers,
          available: availableDrivers,
          active: activeDrivers,
        },

        trips: {
          active: activeTrips,
          pending: pendingTrips,
          completed: completedTrips,
        },

        fleetUtilization,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard analytics",
    });
  }
};

/**
 * Fuel Efficiency
 * Formula:
 * Distance / Fuel Used
 */
exports.getFuelEfficiency = async (req, res) => {
  try {
    const trips = await Trip.find({
      status: "Completed",
    });

    let totalDistance = 0;
    let totalFuel = 0;

    trips.forEach((trip) => {
      totalDistance += trip.actualDistance || 0;
      totalFuel += trip.fuelUsed || 0;
    });

    const efficiency =
      totalFuel === 0
        ? 0
        : (totalDistance / totalFuel).toFixed(2);

    res.status(200).json({
      success: true,
      data: {
        totalDistance,
        totalFuel,
        fuelEfficiency: efficiency,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to calculate fuel efficiency",
    });
  }
};

/**
 * Operational Cost
 * Fuel + Maintenance + Other Expenses
 */
exports.getOperationalCost = async (req, res) => {
  try {
    const fuelLogs = await FuelLog.find();
    const maintenanceLogs = await Maintenance.find();
    const expenses = await Expense.find();

    const fuelCost = fuelLogs.reduce(
      (sum, item) => sum + item.cost,
      0
    );

    const maintenanceCost = maintenanceLogs.reduce(
      (sum, item) => sum + item.cost,
      0
    );

    const expenseCost = expenses.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    res.status(200).json({
      success: true,
      data: {
        fuelCost,
        maintenanceCost,
        expenseCost,
        totalOperationalCost:
          fuelCost + maintenanceCost + expenseCost,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to calculate operational cost",
    });
  }
};

/**
 * Vehicle ROI
 *
 * ROI =
 * Revenue -
 * (Fuel + Maintenance)
 * ---------------------
 * Acquisition Cost
 */
exports.getVehicleROI = async (req, res) => {
  try {
    const vehicles = await Vehicle.find();

    const roiData = [];

    for (const vehicle of vehicles) {
      const trips = await Trip.find({
        vehicle: vehicle._id,
        status: "Completed",
      });

      const fuelLogs = await FuelLog.find({
        vehicle: vehicle._id,
      });

      const maintenance = await Maintenance.find({
        vehicle: vehicle._id,
      });

      const revenue = trips.reduce(
        (sum, trip) => sum + (trip.revenue || 0),
        0
      );

      const fuelCost = fuelLogs.reduce(
        (sum, log) => sum + log.cost,
        0
      );

      const maintenanceCost = maintenance.reduce(
        (sum, item) => sum + item.cost,
        0
      );

      const acquisitionCost =
        vehicle.acquisitionCost || 1;

      const roi =
        (
          (revenue -
            (fuelCost + maintenanceCost)) /
          acquisitionCost
        ).toFixed(2);

      roiData.push({
        vehicleId: vehicle._id,
        registrationNumber: vehicle.registrationNumber,
        vehicleName: vehicle.vehicleName,
        revenue,
        fuelCost,
        maintenanceCost,
        acquisitionCost,
        roi,
      });
    }

    res.status(200).json({
      success: true,
      count: roiData.length,
      data: roiData,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to calculate ROI",
    });
  }
};

/**
 * Vehicle Status Chart
 */
exports.getVehicleStatusChart = async (req, res) => {
  try {
    const data = {
      available: await Vehicle.countDocuments({
        status: "Available",
      }),

      onTrip: await Vehicle.countDocuments({
        status: "On Trip",
      }),

      inShop: await Vehicle.countDocuments({
        status: "In Shop",
      }),

      retired: await Vehicle.countDocuments({
        status: "Retired",
      }),
    };

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

/**
 * Monthly Expense Chart
 */
exports.getMonthlyExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find();

    const monthly = {};

    expenses.forEach((expense) => {
      const month = new Date(expense.date).toLocaleString(
        "default",
        {
          month: "short",
          year: "numeric",
        }
      );

      if (!monthly[month]) monthly[month] = 0;

      monthly[month] += expense.amount;
    });

    res.status(200).json({
      success: true,
      data: monthly,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};