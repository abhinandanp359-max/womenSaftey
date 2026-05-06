import { useState, useRef, useEffect } from 'react'
import { triggerSOS } from '../api/sos'
import { useAuth } from '../context/AuthContext'

export default function SOSButton({ currentLocation }) {
  const { user } = useAuth()
  const [status, setStatus] = useState('idle') // 'idle' | 'confirming' | 'sending' | 'sent' | 'error'
  const [message, setMessage] = useState('')
  const audioRef = useRef(null)
  const confirmTimerRef = useRef(null)

  // Create an alarm audio context on demand
  const playAlarm = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioContext()

      // Create a sequence of beeps
      const beepTimes = [0, 0.3, 0.6, 0.9, 1.2]
      beepTimes.forEach((t) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'square'
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.4, ctx.currentTime + t)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.25)
        osc.start(ctx.currentTime + t)
        osc.stop(ctx.currentTime + t + 0.25)
      })
    } catch (e) {
      console.log('Audio not available')
    }
  }

  const handleClick = async () => {
    if (status === 'confirming') {
      // Second click within 3s → confirm SOS
      clearTimeout(confirmTimerRef.current)
      await sendSOS()
    } else if (status === 'idle') {
      // First click → ask confirmation
      setStatus('confirming')
      setMessage('Tap again to confirm SOS!')
      confirmTimerRef.current = setTimeout(() => {
        setStatus('idle')
        setMessage('')
      }, 3000)
    }
  }

  const sendSOS = async () => {
    setStatus('sending')
    setMessage('Sending SOS alert…')
    playAlarm()

    try {
      const lat = currentLocation?.lat
      const lng = currentLocation?.lng
      const result = await triggerSOS(lat, lng)
      setStatus('sent')
      setMessage(`✅ Alert sent to ${result.contactsAlerted} contact(s)!`)
      setTimeout(() => {
        setStatus('idle')
        setMessage('')
      }, 5000)
    } catch (err) {
      setStatus('error')
      setMessage(err.message || 'Failed to send SOS')
      setTimeout(() => {
        setStatus('idle')
        setMessage('')
      }, 4000)
    }
  }

  useEffect(() => () => clearTimeout(confirmTimerRef.current), [])

  const btnClass = {
    idle: '',
    confirming: 'scale-110',
    sending: 'active opacity-80',
    sent: '',
    error: '',
  }[status]

  const btnLabel = {
    idle: 'SOS',
    confirming: 'CONFIRM?',
    sending: '…',
    sent: '✓',
    error: 'SOS',
  }[status]

  const statusColor = {
    idle: 'text-gray-500 dark:text-gray-400',
    confirming: 'text-yellow-500 font-semibold animate-pulse',
    sending: 'text-blue-500',
    sent: 'text-green-500 font-semibold',
    error: 'text-red-500',
  }[status]

  return (
    <div className="flex flex-col items-center gap-4">
      {/* SOS Button */}
      <button
        id="sos-button"
        onClick={handleClick}
        disabled={status === 'sending'}
        className={`sos-btn w-40 h-40 text-4xl shadow-2xl transition-transform duration-150 ${btnClass}`}
        style={{ fontSize: status === 'confirming' ? '1.4rem' : undefined }}
      >
        {btnLabel}
      </button>

      {/* Status message */}
      {message ? (
        <p className={`text-sm text-center max-w-xs ${statusColor}`}>{message}</p>
      ) : (
        <p className="text-xs text-center text-gray-400 dark:text-gray-500 max-w-xs">
          Tap once to confirm, tap again to send emergency alert
        </p>
      )}

      {/* Contacts warning */}
      {user?.emergencyContacts?.length === 0 && (
        <p className="text-xs text-amber-500 font-medium text-center">
          ⚠️ Add emergency contacts first!
        </p>
      )}
    </div>
  )
}
