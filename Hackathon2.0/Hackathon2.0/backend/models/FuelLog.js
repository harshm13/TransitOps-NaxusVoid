// backend/models/FuelLog.js

const mongoose = require("mongoose");

const fuelLogSchema = new mongoose.Schema(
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

    liters: {
      type: Number,
      required: [true, "Fuel quantity is required"],
      min: [0, "Fuel quantity cannot be negative"],
    },

    cost: {
      type: Number,
      required: [true, "Fuel cost is required"],
      min: [0, "Fuel cost cannot be negative"],
    },

    fuelType: {
      type: String,
      enum: [
        "Petrol",
        "Diesel",
        "CNG",
        "Electric",
        "Hybrid",
        "Other",
      ],
      default: "Diesel",
    },

    odometer: {
      type: Number,
      required: [true, "Odometer reading is required"],
      min: [0, "Invalid odometer reading"],
    },

    fuelStation: {
      type: String,
      trim: true,
      maxlength: [100, "Fuel station name is too long"],
    },

    receiptNumber: {
      type: String,
      trim: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
fuelLogSchema.index({ vehicle: 1 });
fuelLogSchema.index({ trip: 1 });
fuelLogSchema.index({ date: -1 });
fuelLogSchema.index({ fuelType: 1 });

module.exports = mongoose.model("FuelLog", fuelLogSchema);