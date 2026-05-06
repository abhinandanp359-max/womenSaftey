import api from './axios'

export const loginUser = async (email, password) => {
  const res = await api.post('/api/auth/login', { email, password })
  return res.data
}

export const registerUser = async (name, email, password, phone) => {
  const res = await api.post('/api/auth/register', { name, email, password, phone })
  return res.data
}

export const getMe = async (token) => {
  const res = await api.get('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return res.data
}
