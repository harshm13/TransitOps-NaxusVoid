const { Parser } = require('json2csv');

/**
 * Utility to convert an array of JSON objects into a CSV string
 * * @param {Array} data - The array of data objects to convert (e.g., Vehicles, Trips, Analytics)
 * @param {Array} fields - (Optional) Array of specific keys/column headers to include in the export. 
 * If omitted, it will automatically use the keys of the first object.
 * @returns {String} - The formatted CSV string
 */
const exportToCSV = (data, fields) => {
    try {
        if (!data || data.length === 0) {
            // Return empty string or headers only if no data exists
            return '';
        }

        const options = fields ? { fields } : {};
        const parser = new Parser(options);
        const csv = parser.parse(data);
        
        return csv;
    } catch (error) {
        console.error('Error generating CSV:', error);
        throw new Error('Failed to generate CSV format');
    }
};

module.exports = exportToCSV;