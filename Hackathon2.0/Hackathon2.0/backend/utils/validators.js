/**
 * Validates if an email address is properly formatted.
 * Useful for your authController.js when registering/logging in users.
 * * @param {String} email 
 * @returns {Boolean}
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validates if a driver's license is expired.
 * Hackathon Rule: Drivers with expired licenses cannot be assigned to trips.
 * * @param {Date|String} expiryDate 
 * @returns {Boolean} - Returns true if the license is expired.
 */
const isLicenseExpired = (expiryDate) => {
    if (!expiryDate) return true; // Treat missing dates as expired for safety
    return new Date(expiryDate) < new Date();
};

/**
 * Validates if the planned cargo weight is within the vehicle's safe limits.
 * Hackathon Rule: Cargo Weight must not exceed the vehicle's maximum load capacity.
 * * @param {Number} cargoWeight 
 * @param {Number} maxCapacity 
 * @returns {Boolean} - Returns true if the weight is safe.
 */
const isValidCargoWeight = (cargoWeight, maxCapacity) => {
    if (typeof cargoWeight !== 'number' || typeof maxCapacity !== 'number') {
        return false;
    }
    return cargoWeight <= maxCapacity;
};

/**
 * Checks if a vehicle or driver is currently available for dispatch.
 * Hackathon Rule: Retired, In Shop, Suspended, or On Trip entities cannot be assigned.
 * * @param {String} status - The current status of the Vehicle or Driver
 * @returns {Boolean}
 */
const isAvailableForDispatch = (status) => {
    return status === 'Available';
};

module.exports = {
    isValidEmail,
    isLicenseExpired,
    isValidCargoWeight,
    isAvailableForDispatch
};