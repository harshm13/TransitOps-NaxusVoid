// backend/routes/vehicleRoutes.js

const express = require("express");
const router = express.Router();

const vehicleController = require("../controllers/vehicleController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Vehicle CRUD
|--------------------------------------------------------------------------
*/

/**
 * @route   POST /api/vehicles
 * @desc    Create Vehicle
 * @access  Fleet Manager
 */
router.post(
  "/",
  auth,
  authorize("Fleet Manager"),
  vehicleController.createVehicle
);

/**
 * @route   GET /api/vehicles
 * @desc    Get All Vehicles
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
  vehicleController.getVehicles
);

/*
|--------------------------------------------------------------------------
| Vehicle Filters
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/vehicles/available
 * @desc    Get Available Vehicles
 * @access  Fleet Manager, Dispatcher
 */
router.get(
  "/available",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher"
  ),
  vehicleController.getAvailableVehicles
);

/**
 * @route   GET /api/vehicles/in-shop
 * @desc    Get Vehicles In Shop
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/in-shop",
  auth,
  authorize(
    "Fleet Manager",
    "Safety Officer"
  ),
  vehicleController.getVehiclesInShop
);

/**
 * @route   GET /api/vehicles/retired
 * @desc    Get Retired Vehicles
 * @access  Fleet Manager
 */
router.get(
  "/retired",
  auth,
  authorize("Fleet Manager"),
  vehicleController.getRetiredVehicles
);

/*
|--------------------------------------------------------------------------
| Vehicle Actions
|--------------------------------------------------------------------------
*/

/**
 * @route   PATCH /api/vehicles/:id/status
 * @desc    Update Vehicle Status
 * @access  Fleet Manager
 */
router.patch(
  "/:id/status",
  auth,
  authorize("Fleet Manager"),
  vehicleController.updateVehicleStatus
);

/**
 * @route   PATCH /api/vehicles/:id/odometer
 * @desc    Update Vehicle Odometer
 * @access  Fleet Manager, Dispatcher
 */
router.patch(
  "/:id/odometer",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher"
  ),
  vehicleController.updateOdometer
);

/*
|--------------------------------------------------------------------------
| Vehicle By ID
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/vehicles/:id
 * @desc    Get Vehicle By ID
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
  vehicleController.getVehicleById
);

/**
 * @route   PUT /api/vehicles/:id
 * @desc    Update Vehicle
 * @access  Fleet Manager
 */
router.put(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  vehicleController.updateVehicle
);

/**
 * @route   DELETE /api/vehicles/:id
 * @desc    Delete Vehicle
 * @access  Fleet Manager
 */
router.delete(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  vehicleController.deleteVehicle
);

module.exports = router;