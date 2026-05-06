import { useEffect, useRef } from 'react'

/**
 * FakeCallModal — simulates an incoming call UI.
 * Props:
 *   isOpen: boolean
 *   onClose: () => void
 *   callerName: string
 */
export default function FakeCallModal({ isOpen, onClose, callerName = 'Mom 💕' }) {
  const audioRef = useRef(null)

  // Play ringtone using Web Audio API
  const playRingtone = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioContext()
      const pattern = [
        { freq: 440, start: 0, dur: 0.2 },
        { freq: 550, start: 0.25, dur: 0.2 },
        { freq: 440, start: 0.5, dur: 0.2 },
        { freq: 550, start: 0.75, dur: 0.2 },
      ]
      pattern.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.3, ctx.currentTime + start)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur)
        osc.start(ctx.currentTime + start)
        osc.stop(ctx.currentTime + start + dur)
      })
    } catch (e) {}
  }

  useEffect(() => {
    if (!isOpen) return
    playRingtone()
    const t = setInterval(playRingtone, 2000)
    return () => clearInterval(t)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative bg-gradient-to-b from-gray-900 to-gray-800 rounded-3xl p-8 w-80 shadow-2xl border border-gray-700 flex flex-col items-center gap-6 animate-fade-in">
        {/* Header */}
        <p className="text-gray-400 text-sm tracking-widest uppercase">Incoming Call</p>

        {/* Caller avatar */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-5xl shadow-lg">
            👩
          </div>
          {/* Pulsing rings */}
          <span className="absolute inset-0 rounded-full animate-ping bg-primary-400 opacity-20" />
          <span className="absolute inset-[-8px] rounded-full border-2 border-primary-400/40 animate-pulse" />
        </div>

        {/* Caller info */}
        <div className="text-center">
          <h2 className="text-white text-2xl font-bold">{callerName}</h2>
          <p className="text-gray-400 text-sm mt-1">
            <span className="phone-ring inline-block">📱</span> Mobile
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-around w-full mt-2">
          {/* Decline */}
          <button
            onClick={onClose}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center text-2xl shadow-lg transition-colors group-hover:scale-110 transform duration-200">
              📵
            </div>
            <span className="text-gray-400 text-xs">Decline</span>
          </button>

          {/* Answer */}
          <button
            onClick={onClose}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-400 flex items-center justify-center text-2xl shadow-lg transition-colors group-hover:scale-110 transform duration-200">
              📞
            </div>
            <span className="text-gray-400 text-xs">Answer</span>
          </button>
        </div>

        {/* Dismiss hint */}
        <p className="text-gray-600 text-xs">(This is a fake call for your safety)</p>
      </div>
    </div>
  )
}
