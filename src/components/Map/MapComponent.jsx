import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import './MapComponent.css';

// Fix for default marker icon in React Leaflet
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const MapComponent = () => {
  const cdoPosition = [8.4542, 124.6319]; // Cagayan de Oro Coordinates

  // Dummy data for MVP visualization
  const locations = [
    { id: 1, name: "Pueblo de Oro IT Park", lat: 8.4442, lng: 124.6219, type: "Commercial" },
    { id: 2, name: "Phividec Industrial Estate", lat: 8.5000, lng: 124.7500, type: "Industrial" },
    { id: 3, name: "Downtown Business District", lat: 8.4772, lng: 124.6459, type: "Commercial" },
  ];

  return (
    <div className="map-wrapper">
      <div className="map-controls">
        <h3>GIS Investment Map</h3>
        <p>Explore available zones and economic hubs.</p>
        <div className="legend">
          <span className="legend-item"><span className="dot commercial"></span> Commercial</span>
          <span className="legend-item"><span className="dot industrial"></span> Industrial</span>
        </div>
      </div>
      <MapContainer center={cdoPosition} zoom={12} scrollWheelZoom={true} className="leaflet-container">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locations.map(loc => (
          <Marker key={loc.id} position={[loc.lat, loc.lng]}>
            <Popup>
              <strong>{loc.name}</strong><br />
              Type: {loc.type}<br />
              <button className="inquire-btn">Inquire Now</button>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
