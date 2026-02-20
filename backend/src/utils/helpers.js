const jwt = require('jsonwebtoken');
const config = require('../config/environment');

const generateToken = (userId, email, role) => {
  return jwt.sign(
    { id: userId, email, role },
    config.jwtSecret,
    { expiresIn: config.jwtExpire }
  );
};

const sanitizeText = (text) => {
  if (typeof text !== 'string') return '';
  return text.trim().replace(/[<>]/g, '');
};

const formatAnalysisResponse = (analysis) => {
  return {
    id: analysis.id,
    prediction: analysis.prediction,
    confidence: parseFloat(analysis.confidence),
    explanation: analysis.explanation,
    createdAt: analysis.created_at,
  };
};

module.exports = {
  generateToken,
  sanitizeText,
  formatAnalysisResponse,
};
