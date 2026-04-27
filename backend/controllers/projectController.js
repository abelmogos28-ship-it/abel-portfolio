const getProjects = async (req, res) => {
  res.json({ success: true, projects: [] });
};

const createProject = async (req, res) => {
  res.status(201).json({ success: true, message: 'Project created' });
};

module.exports = { getProjects, createProject };
