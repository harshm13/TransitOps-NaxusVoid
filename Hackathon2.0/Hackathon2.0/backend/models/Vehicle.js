// backend/models/Vehicle.js

const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, "Registration Number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },

    vehicleName: {
      type: String,
      required: [true, "Vehicle Name is required"],
      trim: true,
    },

    model: {
      type: String,
      trim: true,
      default: "",
    },

    manufacturer: {
      type: String,
      trim: true,
      default: "",
    },

    vehicleType: {
      type: String,
      required: [true, "Vehicle Type is required"],
      enum: [
        "Truck",
        "Van",
        "Mini Truck",
        "Pickup",
        "Container",
        "Trailer",
        "Bus",
        "Other",
      ],
    },

    maximumLoadCapacity: {
      type: Number,
      required: [true, "Maximum Load Capacity is required"],
      min: [0, "Load Capacity cannot be negative"],
    },

    odometer: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Invalid odometer reading"],
    },

    acquisitionCost: {
      type: Number,
      required: [true, "Acquisition Cost is required"],
      min: [0, "Invalid Acquisition Cost"],
    },

    status: {
      type: String,
      enum: [
        "Available",
        "On Trip",
        "In Shop",
        "Retired",
      ],
      default: "Available",
    },

    fuelType: {
      type: String,
      enum: [
        "Diesel",
        "Petrol",
        "CNG",
        "Electric",
        "Hybrid",
      ],
      default: "Diesel",
    },

    manufacturingYear: {
      type: Number,
      default: new Date().getFullYear(),
    },

    insuranceNumber: {
      type: String,
      trim: true,
      default: "",
    },

    insuranceExpiry: {
      type: Date,
    },

    registrationExpiry: {
      type: Date,
    },

    chassisNumber: {
      type: String,
      trim: true,
      default: "",
    },

    engineNumber: {
      type: String,
      trim: true,
      default: "",
    },

    region: {
      type: String,
      trim: true,
      default: "",
    },

    currentLocation: {
      type: String,
      trim: true,
      default: "",
    },

    lastServiceDate: {
      type: Date,
    },

    nextServiceDate: {
      type: Date,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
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

/*
|--------------------------------------------------------------------------
| Virtual
|--------------------------------------------------------------------------
*/

vehicleSchema.virtual("isAvailable").get(function () {
  return this.status === "Available";
});

/*
|--------------------------------------------------------------------------
| Indexes
|--------------------------------------------------------------------------
*/

vehicleSchema.index({ registrationNumber: 1 }, { unique: true });
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ vehicleType: 1 });
vehicleSchema.index({ region: 1 });

module.exports = mongoose.model("Vehicle", vehicleSchema);