const User = require('../models/User');
const { ApiError } = require('../utils/errors');
const { generateToken } = require('../utils/helpers');

class AuthService {
  static async register(name, email, password) {
    // Check if user exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new ApiError('Email already registered', 409);
    }

    // Create new user
    const user = await User.create(name, email, password);

    // Generate token
    const token = generateToken(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  static async login(email, password) {
    const user = await User.findByEmail(email);
    if (!user) {
      throw new ApiError('Invalid email or password', 401);
    }

    const isPasswordValid = await User.verifyPassword(user.password_hash, password);
    if (!isPasswordValid) {
      throw new ApiError('Invalid email or password', 401);
    }

    const token = generateToken(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }
}

module.exports = AuthService;
