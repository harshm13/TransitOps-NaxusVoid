// backend/routes/tripRoutes.js

const express = require("express");
const router = express.Router();

const tripController = require("../controllers/tripController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Trip CRUD
|--------------------------------------------------------------------------
*/

/**
 * @route   POST /api/trips
 * @desc    Create Trip
 * @access  Fleet Manager, Dispatcher
 */
router.post(
  "/",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.createTrip
);

/**
 * @route   GET /api/trips
 * @desc    Get All Trips
 * @access  Fleet Manager, Dispatcher, Financial Analyst
 */
router.get(
  "/",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Financial Analyst"
  ),
  tripController.getTrips
);

/*
|--------------------------------------------------------------------------
| Trip Filters
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/trips/active
 * @desc    Get Active Trips
 * @access  Fleet Manager, Dispatcher
 */
router.get(
  "/active",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.getActiveTrips
);

/**
 * @route   GET /api/trips/completed
 * @desc    Get Completed Trips
 * @access  Fleet Manager, Dispatcher, Financial Analyst
 */
router.get(
  "/completed",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Financial Analyst"
  ),
  tripController.getCompletedTrips
);

/**
 * @route   GET /api/trips/pending
 * @desc    Get Pending Trips
 * @access  Fleet Manager, Dispatcher
 */
router.get(
  "/pending",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.getPendingTrips
);

/*
|--------------------------------------------------------------------------
| Trip Actions
|--------------------------------------------------------------------------
*/

/**
 * @route   PATCH /api/trips/:id/dispatch
 * @desc    Dispatch Trip
 * @access  Fleet Manager, Dispatcher
 */
router.patch(
  "/:id/dispatch",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.dispatchTrip
);

/**
 * @route   PATCH /api/trips/:id/complete
 * @desc    Complete Trip
 * @access  Fleet Manager, Dispatcher
 */
router.patch(
  "/:id/complete",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.completeTrip
);

/**
 * @route   PATCH /api/trips/:id/cancel
 * @desc    Cancel Trip
 * @access  Fleet Manager, Dispatcher
 */
router.patch(
  "/:id/cancel",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.cancelTrip
);

/*
|--------------------------------------------------------------------------
| Trip By ID
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/trips/:id
 * @desc    Get Trip By ID
 * @access  Fleet Manager, Dispatcher, Financial Analyst
 */
router.get(
  "/:id",
  auth,
  authorize(
    "Fleet Manager",
    "Dispatcher",
    "Financial Analyst"
  ),
  tripController.getTripById
);

/**
 * @route   PUT /api/trips/:id
 * @desc    Update Trip
 * @access  Fleet Manager, Dispatcher
 */
router.put(
  "/:id",
  auth,
  authorize("Fleet Manager", "Dispatcher"),
  tripController.updateTrip
);

/**
 * @route   DELETE /api/trips/:id
 * @desc    Delete Trip
 * @access  Fleet Manager
 */
router.delete(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  tripController.deleteTrip
);

module.exports = router;