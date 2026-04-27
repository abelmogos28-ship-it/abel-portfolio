const express = require('express');
const { createMessage, getMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', createMessage);
router.get('/', protect, getMessages);

module.exports = router;
