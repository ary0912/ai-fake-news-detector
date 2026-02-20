const Analysis = require('../models/Analysis');
const Feedback = require('../models/Feedback');
const { catchAsync, ApiError } = require('../utils/errors');
const { formatAnalysisResponse } = require('../utils/helpers');

const historyController = {
  getUserHistory: catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    const analyses = await Analysis.findByUserId(userId, limit, offset);
    const total = await Analysis.countByUserId(userId);

    res.status(200).json({
      success: true,
      data: {
        analyses: analyses.map(formatAnalysisResponse),
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / limit),
        },
      },
    });
  }),

  submitFeedback: catchAsync(async (req, res) => {
    const { analysisId } = req.params;
    const { comment } = req.body;
    const userId = req.user.id;

    // Verify analysis exists and belongs to user
    const analysis = await Analysis.findById(analysisId);
    if (!analysis || analysis.user_id !== userId) {
      throw new ApiError('Analysis not found', 404);
    }

    const feedback = await Feedback.create(analysisId, userId, comment || null);

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        id: feedback.id,
        analysisId: feedback.analysis_id,
        comment: feedback.comment,
        createdAt: feedback.created_at,
      },
    });
  }),

  getAnalysisFeedback: catchAsync(async (req, res) => {
    const { analysisId } = req.params;
    const userId = req.user.id;

    // Verify analysis exists and belongs to user
    const analysis = await Analysis.findById(analysisId);
    if (!analysis || analysis.user_id !== userId) {
      throw new ApiError('Analysis not found', 404);
    }

    const feedbacks = await Feedback.findByAnalysisId(analysisId);

    res.status(200).json({
      success: true,
      data: feedbacks.map((f) => ({
        id: f.id,
        analysisId: f.analysis_id,
        comment: f.comment,
        createdAt: f.created_at,
      })),
    });
  }),
};

module.exports = historyController;
