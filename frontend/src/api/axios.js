import axios from 'axios'

// Base axios instance — points to backend API
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
})

// Automatically attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('safeguard_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong'
    return Promise.reject(new Error(message))
  }
)

export default api
