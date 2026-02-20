const db = require('../config/database');
const bcrypt = require('bcryptjs');
const config = require('../config/environment');

// In-memory fallback storage for demo/testing
const memoryUserStore = new Map();
let nextUserId = 1;

class User {
  static async create(name, email, password) {
    const hashedPassword = await bcrypt.hash(password, config.bcryptRounds);
    try {
      const result = await db.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at',
        [name, email, hashedPassword]
      );
      return result.rows[0];
    } catch (err) {
      console.warn('Database unavailable, using in-memory storage');
      // Fallback to in-memory storage
      const id = nextUserId++;
      const user = { id, name, email, password_hash: hashedPassword, role: 'user', created_at: new Date() };
      memoryUserStore.set(id, user);
      memoryUserStore.set(email, user);
      return { id, name, email, role: 'user', created_at: user.created_at };
    }
  }

  static async findById(id) {
    try {
      const result = await db.query(
        'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
        [id]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      const user = memoryUserStore.get(id);
      return user ? { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at } : undefined;
    }
  }

  static async findByEmail(email) {
    try {
      const result = await db.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows[0];
    } catch (err) {
      // Fallback to in-memory storage
      return memoryUserStore.get(email);
    }
  }

  static async verifyPassword(hashedPassword, plainPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async getAllUsers(limit = 10, offset = 0) {
    try {
      const result = await db.query(
        'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
        [limit, offset]
      );
      return result.rows;
    } catch (err) {
      // Fallback to in-memory storage
      return Array.from(memoryUserStore.values())
        .filter(u => typeof u.id === 'number')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(offset, offset + limit)
        .map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, created_at: u.created_at }));
    }
  }
}

module.exports = User;
