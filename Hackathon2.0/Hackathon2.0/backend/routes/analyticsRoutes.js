// backend/routes/analyticsRoutes.js

const express = require("express");
const router = express.Router();

const analyticsController = require("../controllers/analyticsController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Dashboard Analytics
|--------------------------------------------------------------------------
*/

// Dashboard KPIs
router.get(
  "/dashboard",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  analyticsController.getDashboardAnalytics
);

/*
|--------------------------------------------------------------------------
| Fuel Analytics
|--------------------------------------------------------------------------
*/

// Fuel Efficiency
router.get(
  "/fuel-efficiency",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  analyticsController.getFuelEfficiency
);

/*
|--------------------------------------------------------------------------
| Operational Cost
|--------------------------------------------------------------------------
*/

router.get(
  "/operational-cost",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  analyticsController.getOperationalCost
);

/*
|--------------------------------------------------------------------------
| Vehicle ROI
|--------------------------------------------------------------------------
*/

router.get(
  "/vehicle-roi",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  analyticsController.getVehicleROI
);

/*
|--------------------------------------------------------------------------
| Vehicle Status Chart
|--------------------------------------------------------------------------
*/

router.get(
  "/vehicle-status",
  auth,
  authorize(
    "Fleet Manager",
    "Financial Analyst",
    "Dispatcher"
  ),
  analyticsController.getVehicleStatusChart
);

/*
|--------------------------------------------------------------------------
| Monthly Expenses
|--------------------------------------------------------------------------
*/

router.get(
  "/monthly-expenses",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  analyticsController.getMonthlyExpenses
);

module.exports = router;