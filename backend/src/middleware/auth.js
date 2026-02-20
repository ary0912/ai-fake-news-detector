const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const { ApiError } = require('../utils/errors');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(new ApiError('Access token required', 401));
  }

  jwt.verify(token, config.jwtSecret, (err, user) => {
    if (err) {
      return next(new ApiError('Invalid or expired token', 401));
    }
    req.user = user;
    next();
  });
};

module.exports = authenticateToken;
