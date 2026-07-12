// backend/routes/expenseRoutes.js

const express = require("express");
const router = express.Router();

const expenseController = require("../controllers/expenseController");
const auth = require("../middleware/auth");
const authorize = require("../middleware/role");

/*
|--------------------------------------------------------------------------
| Expense CRUD
|--------------------------------------------------------------------------
*/

/**
 * @route   POST /api/expenses
 * @desc    Create Expense
 * @access  Fleet Manager, Financial Analyst
 */
router.post(
  "/",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.createExpense
);

/**
 * @route   GET /api/expenses
 * @desc    Get All Expenses
 * @access  Fleet Manager, Financial Analyst
 */
router.get(
  "/",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.getExpenses
);

/**
 * @route   GET /api/expenses/:id
 * @desc    Get Expense By ID
 * @access  Fleet Manager, Financial Analyst
 */
router.get(
  "/:id",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.getExpenseById
);

/**
 * @route   PUT /api/expenses/:id
 * @desc    Update Expense
 * @access  Fleet Manager
 */
router.put(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  expenseController.updateExpense
);

/**
 * @route   DELETE /api/expenses/:id
 * @desc    Delete Expense
 * @access  Fleet Manager
 */
router.delete(
  "/:id",
  auth,
  authorize("Fleet Manager"),
  expenseController.deleteExpense
);

/*
|--------------------------------------------------------------------------
| Expense Filters
|--------------------------------------------------------------------------
*/

/**
 * @route   GET /api/expenses/vehicle/:vehicleId
 * @desc    Get Expenses By Vehicle
 * @access  Fleet Manager, Financial Analyst
 */
router.get(
  "/vehicle/:vehicleId",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.getVehicleExpenses
);

/**
 * @route   GET /api/expenses/type/:type
 * @desc    Get Expenses By Type
 * @access  Fleet Manager, Financial Analyst
 */
router.get(
  "/type/:type",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.getExpensesByType
);

/**
 * @route   GET /api/expenses/operational-cost
 * @desc    Get Total Operational Cost
 * @access  Fleet Manager, Financial Analyst
 */
router.get(
  "/operational-cost",
  auth,
  authorize("Fleet Manager", "Financial Analyst"),
  expenseController.getOperationalCost
);

module.exports = router;