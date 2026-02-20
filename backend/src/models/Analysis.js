const db = require('../config/database');

// In-memory fallback storage
const memoryAnalysisStore = new Map();
let nextAnalysisId = 1;

class Analysis {
  static async create(userId, text, prediction, confidence, explanation) {
    try {
      const result = await db.query(
        'INSERT INTO analyses (user_id, text, prediction, confidence, explanation) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [userId, text, prediction, confidence, explanation]
      );
      return result.rows[0];
    } catch (err) {
      console.warn('Database unavailable, using in-memory storage');
      // Fallback to in-memory storage
      const id = nextAnalysisId++;
      const analysis = { id, user_id: userId, text, prediction, confidence: parseFloat(confidence), explanation, created_at: new Date() };
      memoryAnalysisStore.set(id, analysis);
      return analysis;
    }
  }

  static async findById(id) {
    try {
      const result = await db.query(
        'SELECT * FROM analyses WHERE id = $1',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      return memoryAnalysisStore.get(id);
    }
  }

  static async findByUserId(userId, limit = 20, offset = 0) {
    try {
      const result = await db.query(
        'SELECT * FROM analyses WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
        [userId, limit, offset]
      );
      return result.rows;
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryAnalysisStore.values())
        .filter(a => a.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(offset, offset + limit);
    }
  }

  static async countByUserId(userId) {
    try {
      const result = await db.query(
        'SELECT COUNT(*) as total FROM analyses WHERE user_id = $1',
        [userId]
      );
      return parseInt(result.rows[0].total, 10);
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryAnalysisStore.values()).filter(a => a.user_id === userId).length;
    }
  }

  static async getRecent(limit = 100) {
    try {
      const result = await db.query(
        'SELECT * FROM analyses ORDER BY created_at DESC LIMIT $1',
        [limit]
      );
      return result.rows;
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryAnalysisStore.values())
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, limit);
    }
  }

  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM analyses WHERE id = $1 RETURNING id',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      const analysis = memoryAnalysisStore.get(id);
      memoryAnalysisStore.delete(id);
      return analysis ? { id } : undefined;
    }
  }
}

module.exports = Analysis;
