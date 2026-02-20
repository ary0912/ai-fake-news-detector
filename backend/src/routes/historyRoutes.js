const express = require('express');
const historyController = require('../controllers/historyController');
const {
  validateFeedback,
  handleValidationErrors,
} = require('../middleware/validation');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// GET /history - get user's analysis history
router.get('/', authenticateToken, historyController.getUserHistory);

// POST /history/:analysisId/feedback - submit feedback
router.post(
  '/:analysisId/feedback',
  authenticateToken,
  validateFeedback,
  handleValidationErrors,
  historyController.submitFeedback
);

// GET /history/:analysisId/feedback - get feedback for analysis
router.get(
  '/:analysisId/feedback',
  authenticateToken,
  historyController.getAnalysisFeedback
);

module.exports = router;
