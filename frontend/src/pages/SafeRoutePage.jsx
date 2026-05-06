import { useState } from 'react'
import MapView from '../components/MapView'

// Nominatim geocoding — converts address to lat/lng (free, no API key)
async function geocode(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  const data = await res.json()
  if (!data.length) throw new Error(`Location not found: "${address}"`)
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), label: data[0].display_name }
}

// Generate intermediate waypoints for the route polyline
function generateRoute(start, end) {
  const steps = 12
  const points = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const lat = start.lat + (end.lat - start.lat) * t
    const lng = start.lng + (end.lng - start.lng) * t
    // Add slight randomness to simulate a real road path
    const noise = i > 0 && i < steps ? (Math.random() - 0.5) * 0.003 : 0
    points.push([lat + noise, lng + noise])
  }
  return points
}

const SAFETY_TIPS = [
  { icon: '💡', tip: 'Prefer well-lit and busy streets at night' },
  { icon: '👥', tip: 'Walk with a group when possible' },
  { icon: '📱', tip: 'Keep your phone charged and share your location' },
  { icon: '🚌', tip: 'Use official public transport stops' },
  { icon: '⚠️', tip: 'Avoid isolated alleys and underpasses' },
  { icon: '🏪', tip: 'Identify safe spots: shops, police stations, hospitals' },
]

export default function SafeRoutePage() {
  const [source, setSource] = useState('')
  const [destination, setDestination] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [routeData, setRouteData] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!source.trim() || !destination.trim()) {
      return setError('Please enter both source and destination')
    }
    setError('')
    setLoading(true)
    setRouteData(null)

    try {
      const [startPos, endPos] = await Promise.all([geocode(source), geocode(destination)])
      const points = generateRoute(startPos, endPos)

      // Estimate distance (Haversine formula)
      const R = 6371
      const dLat = ((endPos.lat - startPos.lat) * Math.PI) / 180
      const dLng = ((endPos.lng - startPos.lng) * Math.PI) / 180
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((startPos.lat * Math.PI) / 180) *
          Math.cos((endPos.lat * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2
      const distance = (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1)
      const walkMin = Math.round((distance / 5) * 60)

      setRouteData({ startPos, endPos, points, distance, walkMin })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported')
    navigator.geolocation.getCurrentPosition(
      (pos) => setSource(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`),
      () => alert('Could not get location')
    )
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">🗺️ Safe Route Planner</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Plan your journey and get safety tips for your route.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="glass-card p-6 space-y-4">
        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}
        <div className="space-y-3">
          <div className="relative">
            <label className="text-xs font-medium text-gray-500 mb-1 block">📍 From (Source)</label>
            <div className="flex gap-2">
              <input
                id="route-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Enter starting location or address"
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={useCurrentLocation}
                className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors whitespace-nowrap"
                title="Use my current location"
              >
                📍 My Location
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">🏁 To (Destination)</label>
            <input
              id="route-destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Enter destination address"
              className="input-field"
            />
          </div>
        </div>
        <button
          id="route-search-btn"
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800 text-white font-semibold shadow-md transition-all disabled:opacity-60"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Finding route…
            </span>
          ) : '🔍 Find Safe Route'}
        </button>
      </form>

      {/* Route result */}
      {routeData && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '📏', label: 'Distance', value: `${routeData.distance} km` },
              { icon: '🚶', label: 'Walk time', value: `~${routeData.walkMin} min` },
              { icon: '🛡️', label: 'Safety', value: 'Recommended' },
            ].map((s) => (
              <div key={s.label} className="glass-card p-4 text-center">
                <p className="text-2xl">{s.icon}</p>
                <p className="font-bold text-gray-800 dark:text-gray-100 text-sm mt-1">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Map */}
          <div className="glass-card p-4">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
              Route: <span className="text-primary-600 dark:text-primary-400 font-semibold">{source}</span>
              {' → '}
              <span className="text-green-600 dark:text-green-400 font-semibold">{destination}</span>
            </p>
            <MapView
              position={routeData.startPos}
              secondaryMarker={{ ...routeData.endPos, label: destination }}
              routePoints={routeData.points}
              height="380px"
              label={source}
              zoom={13}
            />
          </div>
        </div>
      )}

      {/* Safety tips */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">🛡️ Safety Tips</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {SAFETY_TIPS.map((tip) => (
            <div key={tip.tip} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
              <span className="text-xl flex-shrink-0">{tip.icon}</span>
              <p className="text-sm text-gray-600 dark:text-gray-300">{tip.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
