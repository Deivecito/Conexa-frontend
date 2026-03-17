import React from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// --- SOLUCIÓN AL BUG DE ICONOS EN REACT ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// --- TU COMPONENTE ACTUALIZADO ---
const LocationPicker = ({ formData, setFormData }) => {
  useMapEvents({
    click(e) {
      // Actualizamos el formData del padre directamente
      setFormData(prev => ({
        ...prev,
        latitud: e.latlng.lat,
        longitud: e.latlng.lng
      }));
    },
  });

  // Si hay coordenadas, dibujamos el Marker automáticamente
  return formData.latitud ? (
    <Marker position={[formData.latitud, formData.longitud]} />
  ) : null;
};
