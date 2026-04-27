const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// File upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'abel_portfolio',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
const promisePool = pool.promise();

// ============================================
// AUTH ENDPOINTS
// ============================================
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        await promisePool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
        res.json({ success: true, message: 'User registered' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const [users] = await promisePool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        const valid = await bcrypt.compare(password, users[0].password);
        if (!valid) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        const token = jwt.sign({ id: users[0].id }, 'secret', { expiresIn: '7d' });
        res.json({ success: true, token, user: { id: users[0].id, name: users[0].name, email: users[0].email } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/auth/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });
    try {
        const decoded = jwt.verify(token, 'secret');
        const [users] = await promisePool.query('SELECT id, name, email FROM users WHERE id = ?', [decoded.id]);
        res.json({ success: true, user: users[0] });
    } catch { res.status(401).json({ success: false }); }
});

// ============================================
// PROFILE ENDPOINTS
// ============================================
app.get('/api/users/profile', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });
    try {
        const decoded = jwt.verify(token, 'secret');
        const [users] = await promisePool.query('SELECT name, bio, education, profile_photo, cv_url FROM users WHERE id = ?', [decoded.id]);
        res.json({ success: true, profile: users[0] || {} });
    } catch { res.status(401).json({ success: false }); }
});

app.put('/api/users/profile', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false });
    try {
        const decoded = jwt.verify(token, 'secret');
        const { name, bio, education, profile_photo, cv_url } = req.body;
        await promisePool.query('UPDATE users SET name = ?, bio = ?, education = ?, profile_photo = ?, cv_url = ? WHERE id = ?', 
            [name, bio, education, profile_photo, cv_url, decoded.id]);
        res.json({ success: true });
    } catch { res.status(401).json({ success: false }); }
});

// ============================================
// UPLOAD ENDPOINTS
// ============================================
app.post('/api/upload/photo', upload.single('photo'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
        const fileUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
        res.json({ success: true, fileUrl: fileUrl });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/upload/cv', upload.single('cv'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
        const fileUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
        res.json({ success: true, fileUrl: fileUrl });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false });
    res.json({ success: true, imageUrl: `http://localhost:${PORT}/uploads/${req.file.filename}` });
});

// ============================================
// SKILLS ENDPOINTS
// ============================================
app.get('/api/skills', async (req, res) => {
    try {
        const [skills] = await promisePool.query('SELECT id, skill_name as name, level as percentage FROM skills');
        res.json({ success: true, skills });
    } catch { res.json({ success: true, skills: [] }); }
});

app.post('/api/skills', async (req, res) => {
    try {
        const { name, percentage } = req.body;
        await promisePool.query('INSERT INTO skills (skill_name, level) VALUES (?, ?)', [name, percentage]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.put('/api/skills/:id', async (req, res) => {
    try {
        const { name, percentage } = req.body;
        await promisePool.query('UPDATE skills SET skill_name = ?, level = ? WHERE id = ?', [name, percentage, req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/skills/:id', async (req, res) => {
    try {
        await promisePool.query('DELETE FROM skills WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

// ============================================
// PROJECTS ENDPOINTS
// ============================================
app.get('/api/projects', async (req, res) => {
    try {
        const [projects] = await promisePool.query('SELECT id, title, description, technologies, image FROM projects');
        res.json({ success: true, projects });
    } catch { res.json({ success: true, projects: [] }); }
});

app.post('/api/projects', async (req, res) => {
    try {
        const { title, description, technologies, image } = req.body;
        await promisePool.query('INSERT INTO projects (title, description, technologies, image) VALUES (?, ?, ?, ?)', 
            [title, description, technologies, image || '']);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.put('/api/projects/:id', async (req, res) => {
    try {
        const { title, description, technologies } = req.body;
        await promisePool.query('UPDATE projects SET title = ?, description = ?, technologies = ? WHERE id = ?', 
            [title, description, technologies, req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/projects/:id', async (req, res) => {
    try {
        await promisePool.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

// ============================================
// BLOGS ENDPOINTS
// ============================================
app.get('/api/blogs/published', async (req, res) => {
    try {
        const [blogs] = await promisePool.query('SELECT id, title, content, tags, created_at FROM blogs WHERE status = "published" ORDER BY created_at DESC');
        res.json({ success: true, blogs });
    } catch { res.json({ success: true, blogs: [] }); }
});

app.post('/api/blogs', async (req, res) => {
    try {
        const { title, content, tags } = req.body;
        await promisePool.query('INSERT INTO blogs (title, content, tags, status) VALUES (?, ?, ?, "published")', [title, content, tags]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.put('/api/blogs/:id', async (req, res) => {
    try {
        const { title, content, tags } = req.body;
        await promisePool.query('UPDATE blogs SET title = ?, content = ?, tags = ? WHERE id = ?', [title, content, tags, req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/blogs/:id', async (req, res) => {
    try {
        await promisePool.query('DELETE FROM blogs WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

// ============================================
// MESSAGES ENDPOINTS
// ============================================
app.post('/api/messages', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        await promisePool.query('INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)', [name, email, subject || '', message]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.get('/api/messages', async (req, res) => {
    try {
        const [messages] = await promisePool.query('SELECT * FROM messages ORDER BY created_at DESC');
        res.json({ success: true, messages });
    } catch { res.json({ success: true, messages: [] }); }
});

app.delete('/api/messages/:id', async (req, res) => {
    try {
        await promisePool.query('DELETE FROM messages WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch { res.status(500).json({ success: false }); }
});

app.get('/', (req, res) => res.json({ message: 'API is running' }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
