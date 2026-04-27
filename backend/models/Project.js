const { pool } = require('../config/db');

class Project {
  static async create(projectData) {
    const { title, description, image, technologies, live_url, github_url, featured, user_id } = projectData;
    const [result] = await pool.query(
      'INSERT INTO projects (title, description, image, technologies, live_url, github_url, featured, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, image, technologies, live_url, github_url, featured || false, user_id]
    );
    return result.insertId;
  }

  static async getAll(user_id = null, featured_only = false) {
    let query = 'SELECT * FROM projects';
    let params = [];
    let conditions = [];
    if (user_id) {
      conditions.push('user_id = ?');
      params.push(user_id);
    }
    if (featured_only) {
      conditions.push('featured = true');
    }
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY featured DESC, created_at DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    const allowedFields = ['title', 'description', 'image', 'technologies', 'live_url', 'github_url', 'featured'];
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        fields.push(${field} = ?);
        values.push(updateData[field]);
      }
    }
    if (fields.length === 0) return false;
    values.push(id);
    const [result] = await pool.query(
      UPDATE projects SET  WHERE id = ?,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Project;
