const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { AppError, asyncHandler } = require('../utils/errorHandler');
const User = require('../models/User');

// Generate JWT tokens
const generateToken = (userId, type = 'access') => {
  const secret = type === 'access' 
    ? config.JWT_ACCESS_SECRET 
    : config.JWT_REFRESH_SECRET;
  
  const expiresIn = type === 'access' 
    ? config.JWT_ACCESS_EXPIRE
    : config.JWT_REFRESH_EXPIRE;

  return jwt.sign({ id: userId, type }, secret, { expiresIn });
};

// Verify token
const verifyToken = (token, type = 'access') => {
  const secret = type === 'access' 
    ? config.JWT_ACCESS_SECRET 
    : config.JWT_REFRESH_SECRET;
  
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    return null;
  }
};

// Protect routes - authentication middleware
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(new AppError('Not authorized to access this route', 401));
  }

  // Verify token
  const decoded = verifyToken(token, 'access');

  if (!decoded) {
    return next(new AppError('Invalid or expired token', 401));
  }

  // Check if user still exists
  const user = await User.findById(decoded.id).select('+password');

  if (!user || !user.isActive) {
    return next(new AppError('User no longer exists', 401));
  }

  // Grant access to protected route
  req.user = user;
  next();
});

// Restrict to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (token) {
    const decoded = verifyToken(token, 'access');
    if (decoded) {
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  }

  next();
});

module.exports = {
  generateToken,
  verifyToken,
  protect,
  restrictTo,
  optionalAuth,
};
