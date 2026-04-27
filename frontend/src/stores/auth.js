import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    userName: (state) => state.user?.full_name || state.user?.username || 'User',
  },

  actions: {
    async login(email, password) {
      this.loading = true
      try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password })
        if (response.data.success) {
          this.token = response.data.token
          this.user = response.data.user
          localStorage.setItem('token', response.data.token)
          return { success: true }
        }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Login failed' }
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      try {
        const response = await axios.post(`${API_URL}/auth/register`, userData)
        if (response.data.success) {
          this.token = response.data.token
          this.user = response.data.user
          localStorage.setItem('token', response.data.token)
          return { success: true }
        }
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Registration failed' }
      } finally {
        this.loading = false
      }
    },

    checkAuth() {
      const token = this.token
      if (token) {
        this.user = { username: 'user', full_name: 'User' }
      }
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
    },
  },
})
