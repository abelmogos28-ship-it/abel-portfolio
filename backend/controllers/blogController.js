const getBlogs = async (req, res) => {
  res.json({ success: true, blogs: [] });
};

const createBlog = async (req, res) => {
  res.status(201).json({ success: true, message: 'Blog created' });
};

module.exports = { getBlogs, createBlog };
