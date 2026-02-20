const express = require('express');
const analysisController = require('../controllers/analysisController');
const {
  validateAnalyze,
  handleValidationErrors,
} = require('../middleware/validation');
const { analysisLimiter } = require('../middleware/rateLimiter');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// POST /analyze - analyze text (public or authenticated)
router.post(
  '/',
  analysisLimiter,
  validateAnalyze,
  handleValidationErrors,
  (req, res, next) => {
    // Make authentication optional
    const authHeader = req.headers['authorization'];
    if (authHeader) {
      return authenticateToken(req, res, next);
    }
    next();
  },
  analysisController.analyze
);

// GET /analyze/:id - get specific analysis
router.get('/:id', analysisController.getAnalysis);

// DELETE /analyze/:id - delete analysis (requires auth)
router.delete('/:id', authenticateToken, analysisController.deleteAnalysis);

module.exports = router;
