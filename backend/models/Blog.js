const { pool } = require('../config/db');

class Blog {
  static async create(blogData) {
    const { title, content, excerpt, image, tags, status, user_id } = blogData;
    const [result] = await pool.query(
      'INSERT INTO blogs (title, content, excerpt, image, tags, status, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, content, excerpt, image, tags, status || 'draft', user_id]
    );
    return result.insertId;
  }

  static async getAll(user_id = null, status = null) {
    let query = 'SELECT b.*, u.username, u.full_name FROM blogs b LEFT JOIN users u ON b.user_id = u.id';
    let params = [];
    let conditions = [];
    if (user_id) {
      conditions.push('b.user_id = ?');
      params.push(user_id);
    }
    if (status) {
      conditions.push('b.status = ?');
      params.push(status);
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY b.created_at DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async getPublished() {
    const [rows] = await pool.query(
      'SELECT b.*, u.username, u.full_name FROM blogs b LEFT JOIN users u ON b.user_id = u.id WHERE b.status = "published" ORDER BY b.created_at DESC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT b.*, u.username, u.full_name FROM blogs b LEFT JOIN users u ON b.user_id = u.id WHERE b.id = ?',
      [id]
    );
    if (rows[0]) {
      await pool.query('UPDATE blogs SET views = views + 1 WHERE id = ?', [id]);
    }
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    const allowedFields = ['title', 'content', 'excerpt', 'image', 'tags', 'status'];
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fields.push(${field} = ?);
        values.push(updateData[field]);
      }
    }
    if (fields.length === 0) return false;
    values.push(id);
    const [result] = await pool.query(
      UPDATE blogs SET  WHERE id = ?,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Blog;
