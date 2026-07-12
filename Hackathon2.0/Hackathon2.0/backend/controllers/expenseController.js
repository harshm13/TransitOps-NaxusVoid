// backend/controllers/expenseController.js

const Expense = require("../models/Expense");
const Vehicle = require("../models/Vehicle");
const Trip = require("../models/Trip");

/**
 * @desc    Create Expense
 * @route   POST /api/expenses
 * @access  Private
 */
exports.createExpense = async (req, res) => {
    try {

        const {
            vehicle,
            trip,
            type,
            amount,
            description,
            date
        } = req.body;

        if (!vehicle || !type || !amount) {
            return res.status(400).json({
                success: false,
                message: "Vehicle, expense type and amount are required."
            });
        }

        const vehicleExists = await Vehicle.findById(vehicle);

        if (!vehicleExists) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found."
            });
        }

        if (trip) {
            const tripExists = await Trip.findById(trip);

            if (!tripExists) {
                return res.status(404).json({
                    success: false,
                    message: "Trip not found."
                });
            }
        }

        const expense = await Expense.create({
            vehicle,
            trip,
            type,
            amount,
            description,
            date: date || Date.now()
        });

        res.status(201).json({
            success: true,
            message: "Expense added successfully.",
            data: expense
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
 * @desc    Get All Expenses
 * @route   GET /api/expenses
 * @access  Private
 */
exports.getExpenses = async (req, res) => {
    try {

        const expenses = await Expense.find()
            .populate("vehicle", "registrationNumber vehicleName")
            .populate("trip", "source destination")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: expenses.length,
            data: expenses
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
 * @desc    Get Expense By ID
 * @route   GET /api/expenses/:id
 * @access  Private
 */
exports.getExpenseById = async (req, res) => {
    try {

        const expense = await Expense.findById(req.params.id)
            .populate("vehicle", "registrationNumber vehicleName")
            .populate("trip");

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        res.status(200).json({
            success: true,
            data: expense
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
 * @desc    Update Expense
 * @route   PUT /api/expenses/:id
 * @access  Private
 */
exports.updateExpense = async (req, res) => {
    try {

        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        const updatedExpense = await Expense.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Expense updated successfully.",
            data: updatedExpense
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
 * @desc    Delete Expense
 * @route   DELETE /api/expenses/:id
 * @access  Private
 */
exports.deleteExpense = async (req, res) => {
    try {

        const expense = await Expense.findById(req.params.id);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        await expense.deleteOne();

        res.status(200).json({
            success: true,
            message: "Expense deleted successfully."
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
 * @desc    Get Expenses By Vehicle
 * @route   GET /api/expenses/vehicle/:vehicleId
 * @access  Private
 */
exports.getVehicleExpenses = async (req, res) => {
    try {

        const expenses = await Expense.find({
            vehicle: req.params.vehicleId
        }).sort({ date: -1 });

        const totalExpense = expenses.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        res.status(200).json({
            success: true,
            totalExpense,
            count: expenses.length,
            data: expenses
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
 * @desc    Get Expenses By Type
 * @route   GET /api/expenses/type/:type
 * @access  Private
 */
exports.getExpensesByType = async (req, res) => {
    try {

        const expenses = await Expense.find({
            type: req.params.type
        });

        const total = expenses.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        res.status(200).json({
            success: true,
            total,
            count: expenses.length,
            data: expenses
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
 * @desc    Get Total Operational Cost
 * @route   GET /api/expenses/operational-cost
 * @access  Private
 */
exports.getOperationalCost = async (req, res) => {
    try {

        const expenses = await Expense.find();

        const totalCost = expenses.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        res.status(200).json({
            success: true,
            totalOperationalCost: totalCost
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};