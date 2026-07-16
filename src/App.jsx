import React, { useState } from 'react';
import './index.css';
import 'leaflet/dist/leaflet.css';
import { Geolocation } from '@capacitor/geolocation';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Solución para el ícono por defecto de Leaflet en React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function App() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Solicita o verifica permisos nativos primero
      const permissions = await Geolocation.checkPermissions();
      if (permissions.location !== 'granted') {
        const request = await Geolocation.requestPermissions();
        if (request.location !== 'granted') {
          setError('Permiso de ubicación denegado.');
          setLoading(false);
          return;
        }
      }

      // Obtiene la posición usando hardware nativo
      const coordinates = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });

      setLocation({
        latitude: coordinates.coords.latitude,
        longitude: coordinates.coords.longitude,
        accuracy: coordinates.coords.accuracy,
      });
    } catch (err) {
      setError(err.message || 'Error al obtener la ubicación nativa.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="container">
      <div className={`card ${location ? 'has-map' : ''}`}>
        <div className="card-content">
          <div className="icon-container">
            <svg className="location-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h1 className="title">Ubicación Actual</h1>
          <p className="subtitle">Descubre las coordenadas de donde te encuentras ahora mismo con precisión.</p>
          
          <button 
            className={`btn-location ${loading ? 'loading' : ''}`} 
            onClick={getLocation} 
            disabled={loading}
          >
            {loading ? 'Obteniendo...' : 'Obtener mi ubicación'}
          </button>

          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          {location && (
            <div className="location-data">
              <div className="data-item">
                <span className="label">Latitud</span>
                <span className="value">{location.latitude.toFixed(6)}</span>
              </div>
              <div className="data-item">
                <span className="label">Longitud</span>
                <span className="value">{location.longitude.toFixed(6)}</span>
              </div>
              <div className="data-item">
                <span className="label">Precisión</span>
                <span className="value">~{Math.round(location.accuracy)} m</span>
              </div>
            </div>
          )}
        </div>
        
        {location && (
          <div className="map-container-wrapper">
            <MapContainer 
              center={[location.latitude, location.longitude]} 
              zoom={16} 
              scrollWheelZoom={true}
              className="map-view"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[location.latitude, location.longitude]}>
                <Popup>
                  Estás aquí. <br /> Precisión: ~{Math.round(location.accuracy)} metros.
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        )}
      </div>
      
      <div className="background-decorations">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
    </div>
  );
}

export default App;
