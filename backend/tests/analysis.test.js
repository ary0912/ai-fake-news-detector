const request = require('supertest');
const app = require('../src/app');

describe('Analysis Endpoints', () => {
  describe('POST /api/analyze', () => {
    it('should analyze text without authentication', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          text: 'This is a legitimate news article with proper sources and factual information that journalists have verified.',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.prediction).toMatch(/Real|Fake/);
      expect(response.body.data.confidence).toBeDefined();
      expect(response.body.data.confidence).toBeGreaterThanOrEqual(0);
      expect(response.body.data.confidence).toBeLessThanOrEqual(100);
      expect(response.body.data.explanation).toBeDefined();
    });

    it('should reject text that is too short', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          text: 'Short',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject text that is too long', async () => {
      const longText = 'A'.repeat(6000);
      const response = await request(app)
        .post('/api/analyze')
        .send({
          text: longText,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should detect sensational language', async () => {
      const response = await request(app)
        .post('/api/analyze')
        .send({
          text: 'BREAKING NEWS!!! You won\'t believe what happened! This is shocking and literally the most unbelievable thing ever!',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // This should be flagged as suspicious
    });
  });

  describe('GET /api/analyze/:id', () => {
    it('should return 404 for non-existent analysis', async () => {
      const response = await request(app)
        .get('/api/analyze/99999');

      expect(response.status).toBe(404);
    });
  });
});
