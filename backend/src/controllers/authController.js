const AuthService = require('../services/AuthService');
const { catchAsync } = require('../utils/errors');

const authController = {
  register: catchAsync(async (req, res) => {
    const { name, email, password } = req.body;

    const result = await AuthService.register(name, email, password);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  }),

  login: catchAsync(async (req, res) => {
    const { email, password } = req.body;

    const result = await AuthService.login(email, password);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  }),

  getCurrentUser: catchAsync(async (req, res) => {
    res.status(200).json({
      success: true,
      data: req.user,
    });
  }),
};

module.exports = authController;
