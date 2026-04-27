<template>
  <div>
    <nav>
      <div class="nav-container">
        <div class="logo">Abel Portfolio</div>
        <div class="nav-links">
          <a @click="currentPage = 'home'">Home</a>
          <a @click="currentPage = 'skills'">Skills</a>
          <a @click="currentPage = 'projects'">Projects</a>
          <a @click="currentPage = 'blogs'">Blogs</a>
          <a @click="currentPage = 'contact'">Contact</a>
          <template v-if="!isLoggedIn">
            <a @click="currentPage = 'login'">Login</a>
            <a @click="currentPage = 'register'">Register</a>
          </template>
          <template v-else>
            <a @click="currentPage = 'dashboard'">Dashboard</a>
            <a @click="logout">Logout</a>
          </template>
        </div>
      </div>
    </nav>

    <div class="container">
      <!-- Home Page -->
      <div v-if="currentPage === 'home'" class="hero">
        <h1>Welcome to My Portfolio</h1>
        <p>I'm a Full Stack Developer passionate about creating amazing web applications</p>
        <button @click="currentPage = 'contact'">Contact Me</button>
      </div>

      <!-- Login Page -->
      <div v-if="currentPage === 'login' && !isLoggedIn" class="form-container">
        <h2>Login</h2>
        <input v-model="loginEmail" type="email" placeholder="Email" />
        <input v-model="loginPassword" type="password" placeholder="Password" />
        <button @click="handleLogin">Sign In</button>
        <p>Don't have an account? <a @click="currentPage = 'register'">Register</a></p>
      </div>

      <!-- Register Page -->
      <div v-if="currentPage === 'register' && !isLoggedIn" class="form-container">
        <h2>Register</h2>
        <input v-model="registerForm.username" placeholder="Username" />
        <input v-model="registerForm.full_name" placeholder="Full Name" />
        <input v-model="registerForm.email" type="email" placeholder="Email" />
        <input v-model="registerForm.password" type="password" placeholder="Password" />
        <button @click="handleRegister">Sign Up</button>
        <p>Already have an account? <a @click="currentPage = 'login'">Login</a></p>
      </div>

      <!-- Dashboard -->
      <div v-if="currentPage === 'dashboard' && isLoggedIn" class="dashboard">
        <h1>Welcome, {{ user?.full_name || user?.username }}!</h1>
        <p>Here's your portfolio overview</p>
        <div class="stats">
          <div class="stat-card" @click="currentPage = 'skills'">
            <h3>Skills</h3>
            <p>{{ stats.skills }}</p>
          </div>
          <div class="stat-card" @click="currentPage = 'projects'">
            <h3>Projects</h3>
            <p>{{ stats.projects }}</p>
          </div>
          <div class="stat-card" @click="currentPage = 'blogs'">
            <h3>Blogs</h3>
            <p>{{ stats.blogs }}</p>
          </div>
        </div>
      </div>

      <!-- Skills Page -->
      <div v-if="currentPage === 'skills'" class="page">
        <h2>My Skills</h2>
        <div class="skills-grid">
          <div v-for="skill in skills" :key="skill.id" class="skill-card">
            <h3>{{ skill.name }}</h3>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: skill.percentage + '%' }">
                {{ skill.percentage }}%
              </div>
            </div>
          </div>
          <div v-if="skills.length === 0" class="no-data">
            No skills added yet. Add some skills to your database!
          </div>
        </div>
      </div>

      <!-- Projects Page -->
      <div v-if="currentPage === 'projects'" class="page">
        <h2>My Projects</h2>
        <div class="projects-grid">
          <div v-for="project in projects" :key="project.id" class="project-card">
            <h3>{{ project.title }}</h3>
            <p>{{ project.description }}</p>
            <div class="tech-tags">
              <span v-for="tech in (project.technologies || '').split(',')" :key="tech" class="tech-tag">
                {{ tech.trim() }}
              </span>
            </div>
            <a v-if="project.live_url" :href="project.live_url" target="_blank">Live Demo →</a>
          </div>
          <div v-if="projects.length === 0" class="no-data">
            No projects added yet. Add some projects to showcase!
          </div>
        </div>
      </div>

      <!-- Blogs Page -->
      <div v-if="currentPage === 'blogs'" class="page">
        <h2>Blog Posts</h2>
        <div class="blogs-grid">
          <div v-for="blog in blogs" :key="blog.id" class="blog-card">
            <h3>{{ blog.title }}</h3>
            <div class="blog-date">{{ new Date(blog.created_at).toLocaleDateString() }}</div>
            <p>{{ blog.excerpt || (blog.content ? blog.content.substring(0, 150) : '') }}</p>
          </div>
          <div v-if="blogs.length === 0" class="no-data">
            No blog posts yet. Check back soon!
          </div>
        </div>
      </div>

      <!-- Contact Page -->
      <div v-if="currentPage === 'contact'" class="page">
        <h2>Contact Me</h2>
        <div class="contact-container">
          <form @submit.prevent="sendMessage" class="contact-form">
            <input v-model="contactForm.name" type="text" placeholder="Your Name" required />
            <input v-model="contactForm.email" type="email" placeholder="Your Email" required />
            <input v-model="contactForm.subject" type="text" placeholder="Subject" required />
            <textarea v-model="contactForm.message" rows="5" placeholder="Your Message" required></textarea>
            <button type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </div>

    <footer>
      <p>&copy; 2024 Abel Portfolio. All rights reserved.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:5001/api'

const currentPage = ref('home')
const isLoggedIn = ref(false)
const user = ref(null)

// Data
const skills = ref([])
const projects = ref([])
const blogs = ref([])

// Forms
const loginEmail = ref('')
const loginPassword = ref('')
const registerForm = ref({ username: '', full_name: '', email: '', password: '' })
const contactForm = ref({ name: '', email: '', subject: '', message: '' })

// Stats
const stats = ref({ skills: 0, projects: 0, blogs: 0 })

// Fetch data from API
const fetchSkills = async () => {
  try {
    const response = await axios.get(`${API_URL}/skills`)
    skills.value = response.data.skills || []
    stats.value.skills = skills.value.length
  } catch (error) {
    console.error('Error fetching skills:', error)
  }
}

const fetchProjects = async () => {
  try {
    const response = await axios.get(`${API_URL}/projects`)
    projects.value = response.data.projects || []
    stats.value.projects = projects.value.length
  } catch (error) {
    console.error('Error fetching projects:', error)
  }
}

const fetchBlogs = async () => {
  try {
    const response = await axios.get(`${API_URL}/blogs/published`)
    blogs.value = response.data.blogs || []
    stats.value.blogs = blogs.value.length
  } catch (error) {
    console.error('Error fetching blogs:', error)
  }
}

// Login
const handleLogin = async () => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: loginEmail.value,
      password: loginPassword.value
    })
    
    if (response.data.success) {
      isLoggedIn.value = true
      user.value = response.data.user
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      currentPage.value = 'dashboard'
      fetchSkills()
      fetchProjects()
      fetchBlogs()
      alert('Login successful!')
    }
  } catch (error) {
    alert('Login failed: ' + (error.response?.data?.message || 'Invalid credentials'))
  }
}

// Register
const handleRegister = async () => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, registerForm.value)
    
    if (response.data.success) {
      isLoggedIn.value = true
      user.value = response.data.user
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      currentPage.value = 'dashboard'
      alert('Registration successful!')
    }
  } catch (error) {
    alert('Registration failed: ' + (error.response?.data?.message || 'Please try again'))
  }
}

// Send message
const sendMessage = async () => {
  try {
    await axios.post(`${API_URL}/messages`, contactForm.value)
    alert('Message sent successfully!')
    contactForm.value = { name: '', email: '', subject: '', message: '' }
  } catch (error) {
    alert('Failed to send message')
  }
}

// Logout
const logout = () => {
  isLoggedIn.value = false
  user.value = null
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  currentPage.value = 'home'
}

// Check auth on mount
onMounted(() => {
  const token = localStorage.getItem('token')
  if (token) {
    isLoggedIn.value = true
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
    currentPage.value = 'dashboard'
    fetchSkills()
    fetchProjects()
    fetchBlogs()
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

nav {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.nav-links a {
  text-decoration: none;
  color: #333;
  cursor: pointer;
  transition: color 0.3s;
  padding: 0.5rem;
}

.nav-links a:hover {
  color: #667eea;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  min-height: calc(100vh - 140px);
}

/* Hero Section */
.hero {
  text-align: center;
  padding: 4rem 2rem;
  background: rgba(255,255,255,0.1);
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.hero h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  color: white;
}

.hero p {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  color: #e0e0e0;
}

.hero button {
  padding: 1rem 2rem;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.3s;
}

.hero button:hover {
  transform: translateY(-3px);
}

/* Forms */
.form-container {
  max-width: 500px;
  margin: 2rem auto;
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.form-container h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
}

.form-container input {
  width: 100%;
  padding: 0.75rem;
  margin: 0.5rem 0;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 1rem;
}

.form-container button {
  width: 100%;
  padding: 0.75rem;
  margin-top: 1rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 1rem;
  cursor: pointer;
}

.form-container a {
  color: #667eea;
  cursor: pointer;
}

/* Dashboard */
.dashboard {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.dashboard h1 {
  color: #333;
  margin-bottom: 0.5rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.stat-card {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 1.5rem;
  border-radius: 10px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-card p {
  font-size: 2rem;
  font-weight: bold;
}

/* Pages */
.page {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.page h2 {
  margin-bottom: 2rem;
  color: #333;
}

/* Skills */
.skills-grid {
  display: grid;
  gap: 1rem;
}

.skill-card {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.progress-bar {
  background: #e0e0e0;
  height: 30px;
  border-radius: 15px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.progress-fill {
  background: linear-gradient(90deg, #667eea, #764ba2);
  height: 100%;
  line-height: 30px;
  padding-left: 1rem;
  color: white;
  border-radius: 15px;
}

/* Projects */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.project-card {
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 1.5rem;
  transition: transform 0.3s;
}

.project-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.tech-tags {
  margin: 1rem 0;
}

.tech-tag {
  display: inline-block;
  background: #f0f0f0;
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  margin: 0.25rem;
}

/* Blogs */
.blogs-grid {
  display: grid;
  gap: 1rem;
}

.blog-card {
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 1.5rem;
  transition: transform 0.3s;
}

.blog-card:hover {
  transform: translateX(10px);
}

.blog-date {
  color: #999;
  font-size: 0.8rem;
  margin: 0.5rem 0;
}

/* Contact */
.contact-container {
  max-width: 600px;
  margin: 0 auto;
}

.contact-form input,
.contact-form textarea {
  width: 100%;
  padding: 0.75rem;
  margin: 0.5rem 0;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.contact-form button {
  width: 100%;
  padding: 0.75rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.no-data {
  text-align: center;
  padding: 2rem;
  color: #999;
}

footer {
  background: rgba(0,0,0,0.8);
  color: white;
  text-align: center;
  padding: 1rem;
  margin-top: 2rem;
}

@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
  }
  .hero h1 {
    font-size: 2rem;
  }
}
</style>
