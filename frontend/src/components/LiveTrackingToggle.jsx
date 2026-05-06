import { useState, useEffect, useRef } from 'react'
import { updateLocation } from '../api/location'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'

/**
 * LiveTrackingToggle — start/stop sending live GPS updates to the backend.
 * Also provides a shareable link.
 * Props:
 *   onLocationUpdate: (pos: {lat, lng}) => void
 */
export default function LiveTrackingToggle({ onLocationUpdate }) {
  const { user } = useAuth()
  const socketRef = useSocket()
  const [tracking, setTracking] = useState(false)
  const [copied, setCopied] = useState(false)
  const intervalRef = useRef(null)

  const shareLink = `${window.location.origin}/track/${user?.id}`

  const startTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')
      return
    }

    setTracking(true)

    // Send location immediately, then every 7 seconds
    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords
          onLocationUpdate?.({ lat, lng })

          // 1) Save to DB via REST
          try {
            await updateLocation(lat, lng)
          } catch (e) {
            console.warn('Location save failed:', e.message)
          }

          // 2) Broadcast via Socket.io
          if (socketRef?.current) {
            socketRef.current.emit('send-location', {
              userId: user.id,
              lat,
              lng,
            })
          }
        },
        (err) => console.warn('Geolocation error:', err.message),
        { enableHighAccuracy: true }
      )
    }

    sendLocation()
    intervalRef.current = setInterval(sendLocation, 7000)
  }

  const stopTracking = () => {
    setTracking(false)
    clearInterval(intervalRef.current)
    intervalRef.current = null
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(`Share this link: ${shareLink}`)
    }
  }

  // Cleanup on unmount
  useEffect(() => () => clearInterval(intervalRef.current), [])

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">📍 Live Tracking</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            {tracking ? 'Broadcasting your location every 7s' : 'Start to share your live location'}
          </p>
        </div>

        {/* Toggle switch */}
        <button
          id="tracking-toggle"
          onClick={tracking ? stopTracking : startTracking}
          className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none ${
            tracking ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
              tracking ? 'translate-x-8' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Live indicator */}
      {tracking && (
        <div className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 font-medium">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary-500" />
          </span>
          Live — tracking active
        </div>
      )}

      {/* Share link */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Shareable link</p>
        <div className="flex gap-2">
          <input
            readOnly
            value={shareLink}
            className="input-field text-xs py-2 flex-1"
          />
          <button
            onClick={copyLink}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              copied
                ? 'bg-green-500 text-white'
                : 'bg-primary-500 hover:bg-primary-600 text-white'
            }`}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  )
}
