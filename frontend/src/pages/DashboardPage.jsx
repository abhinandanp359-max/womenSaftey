import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MapView from '../components/MapView'
import SOSButton from '../components/SOSButton'
import LiveTrackingToggle from '../components/LiveTrackingToggle'
import FakeCallModal from '../components/FakeCallModal'

export default function DashboardPage() {
  const { user } = useAuth()
  const [location, setLocation] = useState(null)     // { lat, lng }
  const [locError, setLocError] = useState('')
  const [fakeCallOpen, setFakeCallOpen] = useState(false)
  const [callerName, setCallerName] = useState('Mom 💕')
  const [time, setTime] = useState(new Date())

  // Get initial location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocError('Geolocation not supported by your browser')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setLocError('Location access denied. Please enable location permissions.'),
      { enableHighAccuracy: true }
    )
  }, [])

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const contactCount = user?.emergencyContacts?.length || 0

  const fakeCaller = user?.emergencyContacts?.[0]?.name
    ? `${user.emergencyContacts[0].name} 💕`
    : 'Mom 💕'

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Greeting Banner */}
      <div className="hero-gradient rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-pink-200 text-sm mt-1">
            {time.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
            {' · '}
            {time.toLocaleTimeString('en-IN')}
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2 text-center">
            <p className="text-2xl font-bold">{contactCount}</p>
            <p className="text-xs text-pink-200">Contacts</p>
          </div>
          <div className={`backdrop-blur rounded-xl px-4 py-2 text-center ${location ? 'bg-white/20' : 'bg-red-900/40'}`}>
            <p className="text-2xl">{location ? '✅' : '❌'}</p>
            <p className="text-xs text-pink-200">Location</p>
          </div>
        </div>
      </div>

      {/* Warning banners */}
      {!contactCount && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold text-amber-800 dark:text-amber-200">No emergency contacts added</p>
            <p className="text-sm text-amber-600 dark:text-amber-400">
              <Link to="/contacts" className="underline hover:no-underline">Add at least one contact</Link> to use SOS alerts.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">📍 Your Location</h2>
              {location && (
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                </span>
              )}
            </div>
            {locError ? (
              <div className="h-64 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-2xl text-center p-6">
                <div>
                  <p className="text-4xl mb-2">📵</p>
                  <p className="text-gray-500 text-sm">{locError}</p>
                </div>
              </div>
            ) : (
              <MapView
                position={location}
                height="320px"
                label={`${user?.name} is here`}
              />
            )}
          </div>

          {/* Live tracking */}
          <LiveTrackingToggle onLocationUpdate={setLocation} />
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* SOS Button card */}
          <div className="glass-card p-6 flex flex-col items-center gap-4">
            <h2 className="font-bold text-lg text-gray-800 dark:text-gray-100 text-center">
              🚨 Emergency SOS
            </h2>
            <SOSButton currentLocation={location} />
          </div>

          {/* Fake Call card */}
          <div className="glass-card p-5 space-y-3">
            <h2 className="font-semibold text-gray-800 dark:text-gray-100">📞 Fake Call</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Simulate an incoming call to safely exit an uncomfortable situation.
            </p>
            <div className="space-y-2">
              <input
                placeholder="Caller name (e.g. Mom)"
                className="input-field text-sm py-2"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value || 'Mom 💕')}
              />
              <button
                id="fake-call-btn"
                onClick={() => setFakeCallOpen(true)}
                className="w-full py-2.5 rounded-xl safe-gradient text-white font-semibold text-sm shadow-md hover:opacity-90 transition-opacity"
              >
                📲 Start Fake Call
              </button>
            </div>
          </div>

          {/* Contacts quick view */}
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">👥 Emergency Contacts</h2>
              <Link to="/contacts" className="text-xs text-primary-500 hover:underline font-medium">
                Manage →
              </Link>
            </div>
            {contactCount === 0 ? (
              <Link to="/contacts" className="block text-center py-4 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-colors text-sm">
                + Add emergency contact
              </Link>
            ) : (
              <ul className="space-y-2">
                {user.emergencyContacts.slice(0, 3).map((c) => (
                  <li key={c._id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.phone}</p>
                    </div>
                  </li>
                ))}
                {contactCount > 3 && (
                  <p className="text-xs text-gray-400 text-center">+{contactCount - 3} more</p>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Fake Call Modal */}
      <FakeCallModal
        isOpen={fakeCallOpen}
        onClose={() => setFakeCallOpen(false)}
        callerName={callerName}
      />
    </main>
  )
}
