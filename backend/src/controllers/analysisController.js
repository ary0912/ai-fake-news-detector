const AnalysisService = require('../services/AnalysisService');
const Analysis = require('../models/Analysis');
const { catchAsync, ApiError } = require('../utils/errors');
const { formatAnalysisResponse } = require('../utils/helpers');

const analysisController = {
  analyze: catchAsync(async (req, res) => {
    const { text } = req.body;
    const userId = req.user?.id || null;

    // Analyze the text
    const { prediction, confidence, explanation } = await AnalysisService.analyzeText(text);

    // Store in database if user is authenticated
    let analysis;
    if (userId) {
      analysis = await Analysis.create(
        userId,
        text,
        prediction,
        confidence,
        explanation
      );
    } else {
      analysis = {
        id: null,
        prediction,
        confidence,
        explanation,
        created_at: new Date(),
      };
    }

    res.status(200).json({
      success: true,
      data: formatAnalysisResponse(analysis),
    });
  }),

  getAnalysis: catchAsync(async (req, res) => {
    const { id } = req.params;

    const analysis = await Analysis.findById(id);
    if (!analysis) {
      throw new ApiError('Analysis not found', 404);
    }

    // Check authorization (user can only view their own analysis or allow public access)
    if (analysis.user_id && req.user && analysis.user_id !== req.user.id) {
      throw new ApiError('Unauthorized', 403);
    }

    res.status(200).json({
      success: true,
      data: formatAnalysisResponse(analysis),
    });
  }),

  deleteAnalysis: catchAsync(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    const analysis = await Analysis.findById(id);
    if (!analysis) {
      throw new ApiError('Analysis not found', 404);
    }

    if (analysis.user_id !== userId) {
      throw new ApiError('Unauthorized', 403);
    }

    await Analysis.delete(id);

    res.status(200).json({
      success: true,
      message: 'Analysis deleted successfully',
    });
  }),
};

module.exports = analysisController;
