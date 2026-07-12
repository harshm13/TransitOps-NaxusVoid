// backend/routes/maintenanceRoutes.js

const express = require("express");
const router = express.Router();

const maintenanceController = require("../controllers/maintenanceController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Maintenance CRUD
|--------------------------------------------------------------------------
*/

/**
 * @route   POST /api/maintenance
 * @desc    Create Maintenance Record
 * @access  Fleet Manager
 */
router.post(
  "/",
  auth,
  authorize("Fleet Manager"),
  maintenanceController.createMaintenance
);

/**
 * @route   GET /api/maintenance
 * @desc    Get All Maintenance Records
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/",
  auth,
  authorize("Fleet Manager", "Safety Officer"),
  maintenanceController.getMaintenanceRecords
);

/*
|--------------------------------------------------------------------------
| Maintenance Filters
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/maintenance/open
 * @desc    Get Open Maintenance Records
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/open",
  auth,
  authorize("Fleet Manager", "Safety Officer"),
  maintenanceController.getOpenMaintenance
);

/**
 * @route   GET /api/maintenance/closed
 * @desc    Get Closed Maintenance Records
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/closed",
  auth,
  authorize("Fleet Manager", "Safety Officer"),
  maintenanceController.getClosedMaintenance
);

/*
|--------------------------------------------------------------------------
| Maintenance Actions
|--------------------------------------------------------------------------
*/

/**
 * @route   PATCH /api/maintenance/:id/close
 * @desc    Close Maintenance Record
 * @access  Fleet Manager
 */
router.patch(
  "/:id/close",
  auth,
  authorize("Fleet Manager"),
  maintenanceController.closeMaintenance
);

/*
|--------------------------------------------------------------------------
| Maintenance By ID
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/maintenance/:id
 * @desc    Get Maintenance By ID
 * @access  Fleet Manager, Safety Officer
 */
router.get(
  "/:id",
  auth,
  authorize("Fleet Manager", "Safety Officer"),
  maintenanceController.getMaintenanceById
);

/**
 * @route   PUT /api/maintenance/:id
 * @desc    Update Maintenance Record
 * @access  Fleet Manager
 */
router.put(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  maintenanceController.updateMaintenance
);

/**
 * @route   DELETE /api/maintenance/:id
 * @desc    Delete Maintenance Record
 * @access  Fleet Manager
 */
router.delete(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  maintenanceController.deleteMaintenance
);

module.exports = router;
