// backend/models/Trip.js

const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      required: [true, "Source is required"],
      trim: true,
    },

    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },

    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: [true, "Vehicle is required"],
    },

    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      required: [true, "Driver is required"],
    },

    cargoWeight: {
      type: Number,
      required: [true, "Cargo weight is required"],
      min: [0, "Cargo weight cannot be negative"],
    },

    plannedDistance: {
      type: Number,
      required: [true, "Planned distance is required"],
      min: [0, "Distance cannot be negative"],
    },

    actualDistance: {
      type: Number,
      default: 0,
      min: [0, "Distance cannot be negative"],
    },

    fuelUsed: {
      type: Number,
      default: 0,
      min: [0, "Fuel cannot be negative"],
    },

    startOdometer: {
      type: Number,
      required: true,
    },

    endOdometer: {
      type: Number,
      default: 0,
    },

    revenue: {
      type: Number,
      default: 0,
      min: [0, "Revenue cannot be negative"],
    },

    status: {
      type: String,
      enum: [
        "Draft",
        "Dispatched",
        "Completed",
        "Cancelled",
      ],
      default: "Draft",
    },

    dispatchDate: {
      type: Date,
    },

    completionDate: {
      type: Date,
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
    },

    remarks: {
      type: String,
      trim: true,
      maxlength: [1000, "Remarks cannot exceed 1000 characters"],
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
| Virtual Field
|--------------------------------------------------------------------------
*/

tripSchema.virtual("fuelEfficiency").get(function () {
  if (this.fuelUsed === 0) return 0;
  return Number(
    (this.actualDistance / this.fuelUsed).toFixed(2)
);
});


/*
|--------------------------------------------------------------------------
| Indexes
|--------------------------------------------------------------------------
*/

tripSchema.index({ vehicle: 1 });
tripSchema.index({ driver: 1 });
tripSchema.index({ status: 1 });
tripSchema.index({ dispatchDate: -1 });

module.exports = mongoose.model("Trip", tripSchema);