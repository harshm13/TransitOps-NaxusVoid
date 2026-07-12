// backend/config/jwt.js

const jwt = require("jsonwebtoken");

/**
 * Generate JWT Token
 * @param {Object} payload
 * @returns {String} JWT Token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

/**
 * Verify JWT Token
 * @param {String} token
 * @returns {Object} Decoded Payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken,
};