const { pool } = require('../config/db');

class Skill {
  static async create(skillData) {
    const { name, category, percentage, icon, user_id } = skillData;
    const [result] = await pool.query(
      'INSERT INTO skills (name, category, percentage, icon, user_id) VALUES (?, ?, ?, ?, ?)',
      [name, category, percentage, icon, user_id]
    );
    return result.insertId;
  }

  static async getAll(user_id = null) {
    let query = 'SELECT * FROM skills';
    let params = [];
    if (user_id) {
      query += ' WHERE user_id = ?';
      params.push(user_id);
    }
    query += ' ORDER BY category, percentage DESC';
    const [rows] = await pool.query(query, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM skills WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    if (updateData.name) {
      fields.push('name = ?');
      values.push(updateData.name);
    }
    if (updateData.category) {
      fields.push('category = ?');
      values.push(updateData.category);
    }
    if (updateData.percentage !== undefined) {
      fields.push('percentage = ?');
      values.push(updateData.percentage);
    }
    if (updateData.icon) {
      fields.push('icon = ?');
      values.push(updateData.icon);
    }
    if (fields.length === 0) return false;
    values.push(id);
    const [result] = await pool.query(
      UPDATE skills SET  WHERE id = ?,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM skills WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Skill;
