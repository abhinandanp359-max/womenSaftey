import { createContext, useContext, useState, useEffect } from 'react'
import { loginUser, registerUser, getMe } from '../api/auth'

// ── Create context ────────────────────────────────────────────
const AuthContext = createContext(null)

// ── Provider ──────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)          // Current user object
  const [token, setToken] = useState(null)         // JWT token
  const [loading, setLoading] = useState(true)     // Initial auth check loading

  // On mount: restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('safeguard_token')
    if (savedToken) {
      setToken(savedToken)
      // Verify token by fetching profile
      getMe(savedToken)
        .then((userData) => setUser(userData))
        .catch(() => {
          // Token expired / invalid — clear it
          localStorage.removeItem('safeguard_token')
          setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // ── Login ─────────────────────────────────────────────────
  const login = async (email, password) => {
    const data = await loginUser(email, password)
    localStorage.setItem('safeguard_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  // ── Register ──────────────────────────────────────────────
  const register = async (name, email, password, phone) => {
    const data = await registerUser(name, email, password, phone)
    localStorage.setItem('safeguard_token', data.token)
    setToken(data.token)
    setUser(data.user)
    return data
  }

  // ── Logout ────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('safeguard_token')
    setToken(null)
    setUser(null)
  }

  // ── Update local user state (e.g., after adding contacts) ─
  const updateUser = (updatedUser) => {
    setUser(updatedUser)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// ── Custom hook ───────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
