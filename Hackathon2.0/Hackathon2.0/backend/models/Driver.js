const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Driver name is required'],
        trim: true
    },
    licenseNumber: {
        type: String,
        required: [true, 'License number is required'],
        unique: true,
        trim: true
    },
    licenseCategory: {
        type: String,
        required: [true, 'License category is required (e.g., Commercial, Heavy, Light)'],
        trim: true
    },
    licenseExpiryDate: {
        type: Date,
        required: [true, 'License expiry date is required']
    },
    contactNumber: {
        type: String,
        required: [true, 'Contact number is required'],
        trim: true
    },
    safetyScore: {
        type: Number,
        default: 100, // Assuming drivers start with a perfect score
        min: [0, 'Safety score cannot be less than 0'],
        max: [100, 'Safety score cannot exceed 100']
    },
    status: {
        type: String,
        enum: ['Available', 'On Trip', 'Off Duty', 'Suspended'],
        default: 'Available'
    }
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Driver', driverSchema);