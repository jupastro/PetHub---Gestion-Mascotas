import React, { useState, useEffect, useContext, useRef } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import { LatLng, RiskZone } from '../../types';
import { getCurrentLocation } from '../../services/geolocationService';
import { MOCK_RISK_ZONES } from '../../constants';
import LoadingSpinner from '../../components/LoadingSpinner';

// Declare Leaflet global since it's loaded via CDN in index.html
declare const L: any;

const RiskMap: React.FC = () => {
  const { selectedPet } = useContext(PetContext)!;
  const [currentLocation, setCurrentLocation] = useState<LatLng | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRiskZones, setActiveRiskZones] = useState<RiskZone[]>([]);
  
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    if (!loading && currentLocation && mapContainerRef.current && !mapInstanceRef.current) {
      // Create map instance
      mapInstanceRef.current = L.map(mapContainerRef.current).setView(
        [currentLocation.latitude, currentLocation.longitude],
        13
      );

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);

      // Create a layer group for markers to easily clear/update them
      markersLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [loading, currentLocation]);

  // Update Markers when location or risk zones change
  useEffect(() => {
    if (mapInstanceRef.current && markersLayerRef.current && currentLocation) {
      markersLayerRef.current.clearLayers();

      // 1. Add User Location Marker
      const userIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #4f46e5; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      L.marker([currentLocation.latitude, currentLocation.longitude], { icon: userIcon })
        .addTo(markersLayerRef.current)
        .bindPopup(`<b>Tú estás aquí</b><br/>Ubicación de ${selectedPet?.name}`);

      // 2. Add Risk Zones
      MOCK_RISK_ZONES.forEach(zone => {
        // Draw circle for the risk area
        L.circle([zone.center.latitude, zone.center.longitude], {
          color: '#ef4444',
          fillColor: '#f87171',
          fillOpacity: 0.3,
          radius: zone.radiusKm * 1000 // Convert km to meters
        }).addTo(markersLayerRef.current)
          .bindPopup(`
            <div class="p-1">
              <h4 class="font-extrabold text-red-700 text-base mb-1">${zone.name}</h4>
              <p class="text-sm"><b>Riesgo:</b> ${zone.riskType}</p>
              <p class="text-xs text-gray-600 mt-1">${zone.recommendations?.[0] || ''}</p>
            </div>
          `);
      });
    }
  }, [currentLocation, selectedPet]);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const location = await getCurrentLocation();
        setCurrentLocation(location);
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchLocation();
  }, []);

  useEffect(() => {
    if (currentLocation) {
      const simulatedActiveZones = MOCK_RISK_ZONES.filter(zone => {
        const distance = Math.sqrt(
          Math.pow(currentLocation.latitude - zone.center.latitude, 2) +
          Math.pow(currentLocation.longitude - zone.center.longitude, 2)
        );
        const distanceInKm = distance * 111.32; // Rough conversion for lat/lng degree to km
        return distanceInKm < zone.radiusKm;
      });
      setActiveRiskZones(simulatedActiveZones);
    }
  }, [currentLocation]);


  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para ver los riesgos geolocalizados.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Mapa de Riesgos para {selectedPet.name}</h2>

      <Card title="Zonas de Riesgo Cercanas">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center text-red-600">
            <p className="mb-2 font-bold">Error de ubicación: {error}</p>
            <p className="text-sm">Por favor, activa el GPS y recarga la página.</p>
          </div>
        ) : (
          <div>
            <div className="w-full h-[400px] bg-gray-100 rounded-xl overflow-hidden border border-gray-200 relative shadow-inner">
               <div ref={mapContainerRef} className="absolute inset-0 z-0"></div>
            </div>
            <p className="mt-4 text-xs text-gray-400 italic">
              Mapa interactivo basado en OpenStreetMap. Los datos de riesgo son simulados para demostración.
            </p>
          </div>
        )}
      </Card>

      {activeRiskZones.length > 0 && (
        <Card title="⚠️ Alertas Críticas" className="mt-6 border-l-8 border-red-500 bg-red-50">
          <ul className="space-y-4">
            {activeRiskZones.map(zone => (
              <li key={zone.id} className="p-4 bg-white rounded-lg shadow-sm border border-red-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xl font-extrabold text-red-800">{zone.name}</h4>
                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded uppercase">{zone.riskType}</span>
                </div>
                <p className="text-sm text-gray-700 mb-2"><strong>Temporada:</strong> {zone.seasonalInfo || 'Variable'}</p>
                {zone.recommendations && (
                  <div className="mt-3">
                    <p className="text-sm font-bold text-gray-800 mb-1">Recomendaciones:</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {zone.recommendations.map((rec, idx) => (
                        <li key={idx}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {activeRiskZones.length === 0 && currentLocation && !loading && !error && (
        <Card title="Estado de Zona" className="mt-6 bg-green-50 border-l-8 border-green-500">
          <div className="flex items-center text-green-700 font-bold">
            <span className="text-2xl mr-3">🛡️</span>
            <p className="text-lg">No se detectaron zonas de riesgo inmediatas en tu ubicación actual.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default RiskMap;