import React, { useContext, useState, useRef, useEffect } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { LatLng, WalkEntry } from '../../types';
import { getCurrentLocation, watchLocation, clearWatch } from '../../services/geolocationService';
import LoadingSpinner from '../../components/LoadingSpinner';

const WalkTracker: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, addWalkEntry } = petContext;

  const [isTracking, setIsTracking] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<LatLng[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null); // timestamp
  const [duration, setDuration] = useState<number>(0); // in seconds
  const [distance, setDistance] = useState<number>(0); // in kilometers
  const [geolocationError, setGeolocationError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const watchIdRef = useRef<number | null>(null);
  const intervalIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<LatLng | null>(null);

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para registrar sus paseos.</p>
      </div>
    );
  }

  // Calculate distance between two LatLng points using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance; // in km
  };

  const handleStartTracking = async () => {
    setIsLoadingLocation(true);
    setGeolocationError(null);
    setCurrentRoute([]);
    setDistance(0);
    setDuration(0);
    setStartTime(Date.now());

    try {
      const initialLocation = await getCurrentLocation();
      setCurrentRoute([initialLocation]);
      lastPositionRef.current = initialLocation;
      setIsTracking(true);
      setIsLoadingLocation(false);

      watchIdRef.current = watchLocation(
        (newLocation) => {
          setCurrentRoute((prevRoute) => {
            const updatedRoute = [...prevRoute, newLocation];
            if (lastPositionRef.current) {
              const segmentDistance = calculateDistance(
                lastPositionRef.current.latitude,
                lastPositionRef.current.longitude,
                newLocation.latitude,
                newLocation.longitude
              );
              setDistance((prevDistance) => prevDistance + segmentDistance);
            }
            lastPositionRef.current = newLocation;
            return updatedRoute;
          });
        },
        (error) => {
          setGeolocationError(error.message);
          setIsTracking(false);
          setIsLoadingLocation(false);
          clearWatch(watchIdRef.current);
        }
      );

      intervalIdRef.current = window.setInterval(() => {
        setDuration((prevDuration) => prevDuration + 1);
      }, 1000);

    } catch (error: any) {
      setGeolocationError(error.message);
      setIsLoadingLocation(false);
      setIsTracking(false);
    }
  };

  const handleStopTracking = () => {
    setIsTracking(false);
    clearWatch(watchIdRef.current);
    if (intervalIdRef.current) {
      clearInterval(intervalIdRef.current);
    }
    const endTime = Date.now();

    const newWalk: WalkEntry = {
      id: crypto.randomUUID(),
      petId: selectedPet.id,
      date: new Date(startTime!).toISOString().split('T')[0],
      startTime: new Date(startTime!).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}),
      endTime: new Date(endTime).toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'}),
      durationMinutes: Math.round(duration / 60),
      distanceKm: parseFloat(distance.toFixed(2)),
      route: currentRoute,
    };
    addWalkEntry(newWalk);
    setStartTime(null);
    setDuration(0);
    setDistance(0);
    setCurrentRoute([]);
    lastPositionRef.current = null;
  };

  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      clearWatch(watchIdRef.current);
      if (intervalIdRef.current) {
        clearInterval(intervalIdRef.current);
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours > 0 ? `${hours}h ` : ''}${minutes}min ${remainingSeconds}s`;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Tracker de Paseos de {selectedPet.name}</h2>

      <Card title="Control de Paseo Actual">
        {geolocationError && <p className="text-red-600 mb-4">{geolocationError}</p>}
        {isLoadingLocation ? (
          <LoadingSpinner />
        ) : (
          <div className="text-center">
            {isTracking ? (
              <>
                <p className="text-2xl font-bold text-indigo-700 mb-2">{formatTime(duration)}</p>
                <p className="text-xl text-gray-700 mb-4">{distance.toFixed(2)} km</p>
                <Button onClick={handleStopTracking} variant="danger" size="lg">
                  Detener Paseo
                </Button>
              </>
            ) : (
              <Button onClick={handleStartTracking} variant="primary" size="lg">
                Iniciar Paseo
              </Button>
            )}
          </div>
        )}

        {currentRoute.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">Ruta en progreso</h3>
            <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
              {/* Placeholder for map visualization */}
              <img
                src={`https://picsum.photos/400/200?random=${Math.random()}`} // Random image for placeholder
                alt="Mapa de ruta"
                className="w-full h-full object-cover"
              />
              <p className="absolute text-gray-500 text-lg">Mapa de la ruta (placeholder)</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default WalkTracker;