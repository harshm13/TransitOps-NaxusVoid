const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: [true, 'Vehicle reference is required']
    },
    serviceType: {
        type: String,
        required: [true, 'Service type is required'],
        enum: ['Oil Change', 'Tire Replacement', 'Engine Repair', 'Routine Inspection', 'Other'],
        default: 'Routine Inspection'
    },
    description: {
        type: String,
        required: [true, 'Please provide a description of the maintenance issue']
    },
    cost: {
        type: Number,
        default: 0, 
        min: 0
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['Active', 'Closed'],
        default: 'Active'
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Tracks which Fleet Manager or user logged the issue
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Maintenance', maintenanceSchema);