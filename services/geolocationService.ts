import { LatLng } from '../types';

export const getCurrentLocation = (): Promise<LatLng> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        let errorMessage = 'Geolocation error: ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'User denied the request for Geolocation.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'The request to get user location timed out.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  });
};

export const watchLocation = (
  onPositionUpdate: (location: LatLng) => void,
  onError: (error: GeolocationPositionError) => void
): number | null => {
  if (!navigator.geolocation) {
    onError({
      code: GeolocationPositionError.POSITION_UNAVAILABLE,
      message: 'Geolocation is not supported by your browser.',
      PERMISSION_DENIED: 1, // for TypeScript compatibility
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
    });
    return null;
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      onPositionUpdate({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    },
    onError,
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
  return watchId;
};

export const clearWatch = (watchId: number | null) => {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
  }
};
