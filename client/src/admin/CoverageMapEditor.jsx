import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet-draw'
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw/dist/leaflet.draw.css'
import { FeatureGroup, GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet'

function statusStyle(status) {
  const color = status === 'available' ? '#168d62' : status === 'upcoming' ? '#d79816' : '#79879a'
  return { color, fillColor: color, fillOpacity: 0.17, weight: 2 }
}

function DrawingControls({ geometry, onGeometryChange, onNewGeometry }) {
  const map = useMap()
  const groupRef = useRef(null)
  useEffect(() => {
    const group = new L.FeatureGroup()
    groupRef.current = group
    map.addLayer(group)
    if (geometry) L.geoJSON(geometry).eachLayer((layer) => group.addLayer(layer))
    const control = new L.Control.Draw({
      draw: { polygon: { allowIntersection: false, showArea: true, shapeOptions: { color: '#1769e8', fillOpacity: 0.18 } }, polyline: false, rectangle: false, circle: false, circlemarker: false, marker: false },
      edit: { featureGroup: group, remove: true },
    })
    map.addControl(control)
    const created = (event) => { group.clearLayers(); group.addLayer(event.layer); onNewGeometry(event.layer.toGeoJSON().geometry) }
    const edited = () => { const layer = group.getLayers()[0]; if (layer) onGeometryChange(layer.toGeoJSON().geometry) }
    const deleted = () => onGeometryChange(null)
    map.on(L.Draw.Event.CREATED, created)
    map.on(L.Draw.Event.EDITED, edited)
    map.on(L.Draw.Event.DELETED, deleted)
    return () => { map.off(L.Draw.Event.CREATED, created); map.off(L.Draw.Event.EDITED, edited); map.off(L.Draw.Event.DELETED, deleted); map.removeControl(control); map.removeLayer(group) }
  }, [map, geometry, onGeometryChange, onNewGeometry])
  return null
}

export default function CoverageMapEditor({ zones = [], editing, onGeometryChange, onNewGeometry }) {
  const editableZone = zones.find((zone) => zone._id === editing)
  return <MapContainer className="admin-coverage-map" center={[-26.8241, -65.2226]} zoom={13} scrollWheelZoom>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {zones.filter((zone) => zone._id !== editing).map((zone) => <GeoJSON key={zone._id} data={zone.geometry} style={() => statusStyle(zone.status)} />)}
    <DrawingControls key={editing || 'new'} geometry={editableZone?.geometry} onGeometryChange={onGeometryChange} onNewGeometry={onNewGeometry} />
  </MapContainer>
}
