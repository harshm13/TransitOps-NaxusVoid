// backend/models/Expense.js

const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: [true, "Vehicle is required"],
    },

    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      default: null,
    },

    type: {
      type: String,
      required: [true, "Expense type is required"],
      enum: [
        "Fuel",
        "Maintenance",
        "Toll",
        "Parking",
        "Insurance",
        "Repair",
        "Salary",
        "Other",
      ],
    },

    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount cannot be negative"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    date: {
      type: Date,
      default: Date.now,
    },

    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "Card",
        "UPI",
        "Bank Transfer",
        "Cheque",
      ],
      default: "Cash",
    },

    receiptNumber: {
      type: String,
      trim: true,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
expenseSchema.index({ vehicle: 1 });
expenseSchema.index({ trip: 1 });
expenseSchema.index({ type: 1 });
expenseSchema.index({ date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);