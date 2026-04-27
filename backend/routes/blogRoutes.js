const express = require('express');
const { getBlogs, createBlog } = require('../controllers/blogController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', getBlogs);
router.get('/published', getBlogs);
router.post('/', protect, createBlog);

module.exports = router;
