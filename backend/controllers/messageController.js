const createMessage = async (req, res) => {
  res.status(201).json({ success: true, message: 'Message sent' });
};

const getMessages = async (req, res) => {
  res.json({ success: true, messages: [] });
};

module.exports = { createMessage, getMessages };
