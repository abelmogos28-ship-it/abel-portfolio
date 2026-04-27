const { pool } = require('../config/db');

class Message {
  static async create(messageData) {
    const { name, email, subject, message } = messageData;
    const [result] = await pool.query(
      'INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name, email, subject, message]
    );
    return result.insertId;
  }

  static async getAll(only_unread = false) {
    let query = 'SELECT * FROM messages';
    if (only_unread) {
      query += ' WHERE is_read = false';
    }
    query += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(query);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM messages WHERE id = ?', [id]);
    return rows[0];
  }

  static async markAsRead(id) {
    const [result] = await pool.query(
      'UPDATE messages SET is_read = true WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Message;
