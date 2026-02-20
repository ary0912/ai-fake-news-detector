const db = require('../config/database');

// In-memory fallback storage
const memoryFeedbackStore = new Map();
let nextFeedbackId = 1;

class Feedback {
  static async create(analysisId, userId, comment) {
    try {
      const result = await db.query(
        'INSERT INTO feedback (analysis_id, user_id, comment) VALUES ($1, $2, $3) RETURNING *',
        [analysisId, userId, comment]
      );
      return result.rows[0];
    } catch (err) {
      console.warn('Database unavailable, using in-memory storage');
      // Fallback to in-memory storage
      const id = nextFeedbackId++;
      const feedback = { id, analysis_id: analysisId, user_id: userId, comment, created_at: new Date() };
      memoryFeedbackStore.set(id, feedback);
      return feedback;
    }
  }

  static async findById(id) {
    try {
      const result = await db.query(
        'SELECT * FROM feedback WHERE id = $1',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      return memoryFeedbackStore.get(id);
    }
  }

  static async findByAnalysisId(analysisId) {
    try {
      const result = await db.query(
        'SELECT * FROM feedback WHERE analysis_id = $1 ORDER BY created_at DESC',
        [analysisId]
      );
      return result.rows;
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryFeedbackStore.values())
        .filter(f => f.analysis_id === analysisId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
  }

  static async findByUserId(userId) {
    try {
      const result = await db.query(
        'SELECT * FROM feedback WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );
      return result.rows;
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryFeedbackStore.values())
        .filter(f => f.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
  }

  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM feedback WHERE id = $1 RETURNING id',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      const feedback = memoryFeedbackStore.get(id);
      memoryFeedbackStore.delete(id);
      return feedback ? { id } : undefined;
    }
  }
}

module.exports = Feedback;
