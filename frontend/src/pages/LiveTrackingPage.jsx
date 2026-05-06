import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import { getLiveLocation } from '../api/location'
import MapView from '../components/MapView'

/**
 * LiveTrackingPage — public shareable page accessed via /track/:userId
 * Anyone with the link can see the tracked user's live location.
 */
export default function LiveTrackingPage() {
  const { userId } = useParams()
  const [position, setPosition] = useState(null)
  const [lastSeen, setLastSeen] = useState(null)
  const [error, setError] = useState('')
  const [connected, setConnected] = useState(false)
  const socketRef = useRef(null)

  useEffect(() => {
    // 1) Fetch latest stored location from DB
    getLiveLocation(userId)
      .then((data) => {
        setPosition({ lat: data.latitude, lng: data.longitude })
        setLastSeen(new Date(data.createdAt))
      })
      .catch(() => setError('No location data found for this user'))

    // 2) Connect via Socket.io for real-time updates
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      // Join the tracked user's room
      socket.emit('join-room', userId)
    })

    socket.on('receive-location', ({ lat, lng }) => {
      setPosition({ lat, lng })
      setLastSeen(new Date())
      setError('')
    })

    socket.on('disconnect', () => setConnected(false))

    return () => socket.disconnect()
  }, [userId])

  const formatLastSeen = () => {
    if (!lastSeen) return 'Unknown'
    const diff = Math.floor((Date.now() - lastSeen.getTime()) / 1000)
    if (diff < 10) return 'just now'
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    return lastSeen.toLocaleTimeString()
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="hero-gradient px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🛡️</span>
            <div>
              <h1 className="text-white font-bold text-lg">SafeGuard — Live Tracking</h1>
              <p className="text-pink-200 text-xs">Real-time location sharing</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
            <span className="text-xs text-pink-200">{connected ? 'Live' : 'Connecting…'}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-4">
        {/* Status bar */}
        <div className="glass-card p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              {position ? '📍 Location received' : '⏳ Waiting for location…'}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Last updated: {formatLastSeen()}</p>
          </div>
          {position && (
            <a
              href={`https://www.google.com/maps?q=${position.lat},${position.lng}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold transition-colors"
            >
              Open in Maps ↗
            </a>
          )}
        </div>

        {error ? (
          <div className="glass-card p-8 text-center space-y-3">
            <p className="text-4xl">📵</p>
            <p className="text-gray-500 dark:text-gray-400">{error}</p>
            <p className="text-xs text-gray-400">The user may not have started live tracking yet.</p>
          </div>
        ) : (
          <div className="glass-card p-4">
            <MapView position={position} height="450px" label="📍 Live Location" zoom={15} />
          </div>
        )}

        {position && (
          <div className="glass-card p-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Latitude</p>
              <p className="font-mono font-semibold text-gray-800 dark:text-gray-100">{position.lat.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Longitude</p>
              <p className="font-mono font-semibold text-gray-800 dark:text-gray-100">{position.lng.toFixed(6)}</p>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-500 dark:text-gray-600 pb-4">
          This live tracking link was shared with you by a SafeGuard user for their safety.
        </p>
      </div>
    </div>
  )
}
