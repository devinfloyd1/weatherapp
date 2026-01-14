import { useState, useEffect, useCallback } from 'react';
import { WeatherData, GeoLocation, AirQuality, SavedLocation } from '../types/weather';
import {
  getCurrentWeatherAndForecast,
  searchLocations,
  getLocationByCoords,
  getAirQuality
} from '../services/weatherApi';

const STORAGE_KEY = 'weather_saved_locations';
const CURRENT_LOCATION_KEY = 'weather_current_location';

export function useWeather() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [airQuality, setAirQuality] = useState<AirQuality | null>(null);
  const [currentLocation, setCurrentLocation] = useState<GeoLocation | null>(null);
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<GeoLocation[]>([]);
  const [searching, setSearching] = useState(false);

  // Load saved locations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setSavedLocations(JSON.parse(saved));
      } catch {
        console.error('Failed to parse saved locations');
      }
    }

    const lastLocation = localStorage.getItem(CURRENT_LOCATION_KEY);
    if (lastLocation) {
      try {
        const location = JSON.parse(lastLocation);
        fetchWeatherForLocation(location.lat, location.lon, location);
      } catch {
        getCurrentPosition();
      }
    } else {
      getCurrentPosition();
    }
  }, []);

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = await getLocationByCoords(latitude, longitude);
        if (location) {
          fetchWeatherForLocation(latitude, longitude, location);
        } else {
          fetchWeatherForLocation(latitude, longitude);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        // Default to a location if geolocation fails
        fetchWeatherForLocation(40.7128, -74.0060, {
          name: 'New York',
          lat: 40.7128,
          lon: -74.0060,
          country: 'US',
          state: 'New York',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, []);

  const fetchWeatherForLocation = useCallback(async (
    lat: number,
    lon: number,
    location?: GeoLocation
  ) => {
    setLoading(true);
    setError(null);

    try {
      const [weather, air] = await Promise.all([
        getCurrentWeatherAndForecast(lat, lon),
        getAirQuality(lat, lon),
      ]);

      setWeatherData(weather);
      setAirQuality(air);

      if (location) {
        setCurrentLocation(location);
        localStorage.setItem(CURRENT_LOCATION_KEY, JSON.stringify(location));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  }, []);

  const searchLocation = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const results = await searchLocations(query);
      setSearchResults(results);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const selectLocation = useCallback((location: GeoLocation) => {
    setSearchResults([]);
    fetchWeatherForLocation(location.lat, location.lon, location);
  }, [fetchWeatherForLocation]);

  const saveLocation = useCallback((location: GeoLocation) => {
    const newSaved: SavedLocation = {
      id: `${location.lat}-${location.lon}`,
      name: location.name,
      lat: location.lat,
      lon: location.lon,
      country: location.country,
      state: location.state,
    };

    setSavedLocations((prev) => {
      const exists = prev.some((l) => l.id === newSaved.id);
      if (exists) return prev;
      const updated = [...prev, newSaved];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeLocation = useCallback((id: string) => {
    setSavedLocations((prev) => {
      const updated = prev.filter((l) => l.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const refreshWeather = useCallback(() => {
    if (currentLocation) {
      fetchWeatherForLocation(currentLocation.lat, currentLocation.lon, currentLocation);
    } else {
      getCurrentPosition();
    }
  }, [currentLocation, fetchWeatherForLocation, getCurrentPosition]);

  return {
    weatherData,
    airQuality,
    currentLocation,
    savedLocations,
    loading,
    error,
    searchResults,
    searching,
    searchLocation,
    selectLocation,
    saveLocation,
    removeLocation,
    refreshWeather,
    getCurrentPosition,
  };
}
