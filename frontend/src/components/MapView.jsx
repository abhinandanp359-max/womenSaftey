import { useEffect, useRef } from 'react'
import L from 'leaflet'

// Fix Leaflet's default broken marker icon in Vite/webpack builds
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

/**
 * MapView — renders a Leaflet map with a marker at the given position.
 * Props:
 *   position: { lat, lng } | null
 *   zoom: number (default 15)
 *   height: string (default '350px')
 *   label: string (marker popup text)
 *   secondaryMarker: { lat, lng, label } | null  (for route destination)
 *   routePoints: Array<[lat, lng]>               (draws a polyline)
 */
export default function MapView({
  position,
  zoom = 15,
  height = '350px',
  label = 'You are here',
  secondaryMarker = null,
  routePoints = [],
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)
  const secondaryMarkerRef = useRef(null)
  const polylineRef = useRef(null)

  // Initialize map once
  useEffect(() => {
    if (mapInstanceRef.current) return

    const defaultPos = position || { lat: 20.5937, lng: 78.9629 } // India center

    const map = L.map(mapRef.current, {
      center: [defaultPos.lat, defaultPos.lng],
      zoom,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
  }, [])

  // Update primary marker when position changes
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !position) return

    if (markerRef.current) {
      markerRef.current.setLatLng([position.lat, position.lng])
    } else {
      // Custom red icon for user's position
      const icon = L.divIcon({
        html: `<div style="
          width:20px;height:20px;
          background:radial-gradient(circle, #f43f5e, #be123c);
          border-radius:50%;border:3px solid white;
          box-shadow:0 0 0 4px rgba(244,63,94,0.3);
        "></div>`,
        className: '',
        iconAnchor: [10, 10],
      })
      markerRef.current = L.marker([position.lat, position.lng], { icon })
        .addTo(map)
        .bindPopup(label)
        .openPopup()
    }

    map.setView([position.lat, position.lng], map.getZoom())
  }, [position, label])

  // Secondary marker (e.g., destination)
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (secondaryMarker) {
      const icon = L.divIcon({
        html: `<div style="
          width:20px;height:20px;
          background:radial-gradient(circle,#10b981,#059669);
          border-radius:50%;border:3px solid white;
          box-shadow:0 0 0 4px rgba(16,185,129,0.3);
        "></div>`,
        className: '',
        iconAnchor: [10, 10],
      })
      if (secondaryMarkerRef.current) {
        secondaryMarkerRef.current.setLatLng([secondaryMarker.lat, secondaryMarker.lng])
      } else {
        secondaryMarkerRef.current = L.marker(
          [secondaryMarker.lat, secondaryMarker.lng],
          { icon }
        )
          .addTo(map)
          .bindPopup(secondaryMarker.label || 'Destination')
      }
    }
  }, [secondaryMarker])

  // Draw route polyline
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || routePoints.length < 2) return

    if (polylineRef.current) {
      polylineRef.current.setLatLngs(routePoints)
    } else {
      polylineRef.current = L.polyline(routePoints, {
        color: '#f43f5e',
        weight: 5,
        opacity: 0.8,
        dashArray: '10, 5',
      }).addTo(map)
    }

    map.fitBounds(polylineRef.current.getBounds(), { padding: [40, 40] })
  }, [routePoints])

  return (
    <div
      ref={mapRef}
      id="map-view"
      style={{ height, width: '100%' }}
      className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-md"
    />
  )
}
