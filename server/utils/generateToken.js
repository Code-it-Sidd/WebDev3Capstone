const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT token containing the user id
 * @param {string} id - User ObjectId string
 * @returns {string} - JSON Web Token valid for 30 days
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

module.exports = generateToken;
