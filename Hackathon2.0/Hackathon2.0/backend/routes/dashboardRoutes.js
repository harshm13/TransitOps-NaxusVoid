// backend/routes/dashboardRoutes.js

const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Dashboard Overview
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/dashboard
 * @desc    Dashboard Overview
 * @access  Private
 */
router.get(
  "/",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Safety Officer",
    "Financial Analyst"
  ),
  dashboardController.getDashboard
);

/*
|--------------------------------------------------------------------------
| Recent Trips
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/dashboard/recent-trips
 * @desc    Get Recent Trips
 * @access  Private
 */
router.get(
  "/recent-trips",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Financial Analyst"
  ),
  dashboardController.getRecentTrips
);

/*
|--------------------------------------------------------------------------
| Recent Maintenance
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/dashboard/recent-maintenance
 * @desc    Get Recent Maintenance Records
 * @access  Private
 */
router.get(
  "/recent-maintenance",
  auth,
  authorize(
    "Fleet Manager",
    "Safety Officer",
    "Financial Analyst"
  ),
  dashboardController.getRecentMaintenance
);

/*
|--------------------------------------------------------------------------
| License Expiry Alerts
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/dashboard/license-alerts
 * @desc    Drivers with licenses expiring in next 30 days
 * @access  Private
 */
router.get(
  "/license-alerts",
  auth,
  authorize(
    "Fleet Manager",
    "Safety Officer"
  ),
  dashboardController.getLicenseAlerts
);

/*
|--------------------------------------------------------------------------
| Dispatch Ready Resources
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/dashboard/dispatch-ready
 * @desc    Available Vehicles & Drivers
 * @access  Private
 */
router.get(
  "/dispatch-ready",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher"
  ),
  dashboardController.getDispatchReady
);

module.exports = router;