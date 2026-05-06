import { createContext, useContext, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
  const { user, token } = useAuth()
  // Keep a stable ref to the socket instance
  const socketRef = useRef(null)

  useEffect(() => {
    if (!user || !token) return

    // Connect to backend Socket.io server
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      transports: ['websocket'],
    })

    socketRef.current = socket

    // Join the user's personal room so they receive targeted events
    socket.emit('join-room', user.id)

    socket.on('connect', () => {
      console.log('🔗 Socket connected:', socket.id)
      socket.emit('join-room', user.id)
    })

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected')
    })

    // Cleanup on unmount or user logout
    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [user, token])

  return (
    <SocketContext.Provider value={socketRef}>
      {children}
    </SocketContext.Provider>
  )
}

// Returns the socket ref — call .current to access the socket
export const useSocket = () => useContext(SocketContext)
