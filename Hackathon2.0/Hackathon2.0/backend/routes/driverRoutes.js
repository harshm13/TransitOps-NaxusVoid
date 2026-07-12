// backend/routes/driverRoutes.js

const express = require("express");
const router = express.Router();

const driverController = require("../controllers/driverController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Driver CRUD
|--------------------------------------------------------------------------
*/

/**
 * @route   POST /api/drivers
 * @desc    Create Driver
 * @access  Fleet Manager
 */
router.post(
  "/",
  auth,
  authorize("Fleet Manager"),
  driverController.createDriver
);

/**
 * @route   GET /api/drivers
 * @desc    Get All Drivers
 * @access  Fleet Manager, Dispatcher, Safety Officer
 */
router.get(
  "/",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Safety Officer"
  ),
  driverController.getDrivers
);

/**
 * @route   GET /api/drivers/:id
 * @desc    Get Driver By ID
 * @access  Fleet Manager, Dispatcher, Safety Officer
 */
router.get(
  "/:id",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Safety Officer"
  ),
  driverController.getDriverById
);

/**
 * @route   PUT /api/drivers/:id
 * @desc    Update Driver
 * @access  Fleet Manager
 */
router.put(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  driverController.updateDriver
);

/**
 * @route   DELETE /api/drivers/:id
 * @desc    Delete Driver
 * @access  Fleet Manager
 */
router.delete(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  driverController.deleteDriver
);

/*
|--------------------------------------------------------------------------
| Driver Status
|--------------------------------------------------------------------------
*/

/**
 * @route   PATCH /api/drivers/:id/status
 * @desc    Update Driver Status
 * @access  Fleet Manager
 */
router.patch(
  "/:id/status",
  auth,
  authorize("Fleet Manager"),
  driverController.updateDriverStatus
);

/*
|--------------------------------------------------------------------------
| Driver Filters
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/drivers/available/list
 * @desc    Get Available Drivers
 * @access  Fleet Manager, Dispatcher
 */
router.get(
  "/available/list",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher"
  ),
  driverController.getAvailableDrivers
);

/**
 * @route   GET /api/drivers/suspended/list
 * @desc    Get Suspended Drivers
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/suspended/list",
  auth,
  authorize(
    "Fleet Manager",
    "Safety Officer"
  ),
  driverController.getSuspendedDrivers
);

/**
 * @route   GET /api/drivers/license-expiry
 * @desc    Drivers whose licenses expire soon
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/license-expiry",
  auth,
  authorize(
    "Fleet Manager",
    "Safety Officer"
  ),
  driverController.getLicenseExpiryDrivers
);

module.exports = router;