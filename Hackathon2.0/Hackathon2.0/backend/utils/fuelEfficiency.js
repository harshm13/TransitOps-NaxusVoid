/**
 * Utility to calculate Vehicle Fuel Efficiency
 * Formula: Distance / Fuel Consumed
 * * @param {Number} distance - Total distance traveled (e.g., from trip plannedDistance or odometer delta)
 * @param {Number} fuelConsumed - Total fuel consumed (e.g., in liters from FuelLogs)
 * @returns {Number} - The fuel efficiency rounded to 2 decimal places
 */
const calculateFuelEfficiency = (distance, fuelConsumed) => {
    // Validate inputs and prevent division by zero
    if (typeof fuelConsumed !== 'number' || fuelConsumed <= 0) {
        return 0;
    }

    if (typeof distance !== 'number' || distance < 0) {
        return 0;
    }

    const efficiency = distance / fuelConsumed;
    
    // Return the result rounded to 2 decimal places for a cleaner UI dashboard
    return Math.round(efficiency * 100) / 100;
};

module.exports = calculateFuelEfficiency;