import { useState, useEffect } from 'react';
import { useWeather } from './hooks/useWeather';
import { CurrentWeather } from './components/CurrentWeather';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { WeatherDetails } from './components/WeatherDetails';
import { LocationSearch } from './components/LocationSearch';
import './App.css';

type WeatherType = 'clear' | 'clouds' | 'rain' | 'thunderstorm' | 'snow' | 'mist';

function App() {
  const {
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
    refreshWeather,
    getCurrentPosition,
  } = useWeather();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDay, setIsDay] = useState(true);

  // Determine if it's day or night based on sunrise/sunset
  useEffect(() => {
    if (weatherData) {
      const now = Date.now() / 1000;
      const sunrise = weatherData.current.sunrise;
      const sunset = weatherData.current.sunset;
      setIsDay(now >= sunrise && now < sunset);
    }
  }, [weatherData]);

  // Get background class based on weather condition
  const getWeatherClass = (): WeatherType | 'default' => {
    if (!weatherData) return 'default';
    const condition = weatherData.current.weather[0].main.toLowerCase();

    if (condition === 'clear') return 'clear';
    if (condition === 'clouds') return 'clouds';
    if (condition === 'rain' || condition === 'drizzle') return 'rain';
    if (condition === 'thunderstorm') return 'thunderstorm';
    if (condition === 'snow') return 'snow';
    if (['mist', 'fog', 'haze', 'smoke', 'dust'].includes(condition)) return 'mist';

    return 'default';
  };

  const handleRefresh = () => {
    refreshWeather();
  };

  if (loading && !weatherData) {
    return (
      <div className={`app weather-clear ${isDay ? 'day' : 'night'}`}>
        <div className="loading-container">
          <div className="loading-spinner large" />
          <p>Loading weather data...</p>
        </div>
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className={`app weather-clear ${isDay ? 'day' : 'night'}`}>
        <div className="error-container">
          <p className="error-message">{error}</p>
          <button className="retry-button" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`app weather-${getWeatherClass()} ${isDay ? 'day' : 'night'}`}>
      <div className="weather-background">
        <div className="gradient-overlay" />
        {getWeatherClass() === 'rain' && <RainAnimation />}
        {getWeatherClass() === 'snow' && <SnowAnimation />}
        {getWeatherClass() === 'clear' && isDay && <SunAnimation />}
        {getWeatherClass() === 'clear' && !isDay && <StarsAnimation />}
      </div>

      <header className="app-header">
        <button
          className="header-button"
          onClick={() => setIsSearchOpen(true)}
          aria-label="Search locations"
        >
          🔍
        </button>
        <button
          className="header-button"
          onClick={handleRefresh}
          aria-label="Refresh weather"
          disabled={loading}
        >
          {loading ? '⏳' : '↻'}
        </button>
      </header>

      <main className="weather-content">
        {weatherData && (
          <>
            <CurrentWeather
              weather={weatherData.current}
              location={currentLocation}
              timezone_offset={weatherData.timezone_offset}
            />

            <HourlyForecast
              hourly={weatherData.hourly}
              timezone_offset={weatherData.timezone_offset}
              sunrise={weatherData.current.sunrise}
              sunset={weatherData.current.sunset}
            />

            <DailyForecast
              daily={weatherData.daily}
              timezone_offset={weatherData.timezone_offset}
            />

            <WeatherDetails
              weather={weatherData.current}
              airQuality={airQuality}
              timezone_offset={weatherData.timezone_offset}
            />
          </>
        )}
      </main>

      <LocationSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        searchResults={searchResults}
        savedLocations={savedLocations}
        searching={searching}
        onSearch={searchLocation}
        onSelectLocation={selectLocation}
        onGetCurrentLocation={getCurrentPosition}
        currentLocation={currentLocation}
      />
    </div>
  );
}

// Animated backgrounds
function RainAnimation() {
  return (
    <div className="rain-animation">
      {Array.from({ length: 100 }).map((_, i) => (
        <div
          key={i}
          className="raindrop"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${0.5 + Math.random() * 0.5}s`,
            animationDelay: `${Math.random() * 2}s`,
          }}
        />
      ))}
    </div>
  );
}

function SnowAnimation() {
  return (
    <div className="snow-animation">
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          className="snowflake"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 3}s`,
            fontSize: `${8 + Math.random() * 12}px`,
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
}

function SunAnimation() {
  return (
    <div className="sun-animation">
      <div className="sun-glow" />
    </div>
  );
}

function StarsAnimation() {
  return (
    <div className="stars-animation">
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          className="star"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 60}%`,
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}
    </div>
  );
}

export default App;
