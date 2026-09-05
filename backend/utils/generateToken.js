const jwt = require('jsonwebtoken');

// Creates a signed JWT containing only the user's id.
// Keep the payload minimal - never put sensitive data in a JWT
// since it's just base64-encoded, not encrypted.
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
