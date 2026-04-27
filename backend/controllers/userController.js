const getUsers = async (req, res) => {
  res.json({ success: true, users: [] });
};

module.exports = { getUsers };
