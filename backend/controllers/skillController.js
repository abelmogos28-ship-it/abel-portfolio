const getSkills = async (req, res) => {
  res.json({ success: true, skills: [] });
};

const createSkill = async (req, res) => {
  res.status(201).json({ success: true, message: 'Skill created' });
};

module.exports = { getSkills, createSkill };
