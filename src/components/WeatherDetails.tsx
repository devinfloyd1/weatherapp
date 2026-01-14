import { CurrentWeather, AirQuality } from '../types/weather';

interface WeatherDetailsProps {
  weather: CurrentWeather;
  airQuality: AirQuality | null;
  timezone_offset: number;
}

export function WeatherDetails({ weather, airQuality, timezone_offset }: WeatherDetailsProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date((timestamp + timezone_offset) * 1000);
    const hours = date.getUTCHours();
    const minutes = date.getUTCMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const getUVDescription = (uvi: number) => {
    if (uvi <= 2) return 'Low';
    if (uvi <= 5) return 'Moderate';
    if (uvi <= 7) return 'High';
    if (uvi <= 10) return 'Very High';
    return 'Extreme';
  };

  const getWindDirection = (deg: number) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(deg / 22.5) % 16];
  };

  const getAQIDescription = (aqi: number) => {
    const descriptions = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    return descriptions[aqi] || 'Unknown';
  };

  const getVisibilityDescription = (visibility: number) => {
    const miles = visibility / 1609.34;
    if (miles >= 10) return 'Clear';
    if (miles >= 5) return 'Good';
    if (miles >= 2) return 'Moderate';
    if (miles >= 1) return 'Poor';
    return 'Very Poor';
  };

  return (
    <div className="weather-details-grid">
      {/* UV Index */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">☀️</span>
          <span className="detail-label">UV INDEX</span>
        </div>
        <div className="detail-value">{weather.uvi ?? 0}</div>
        <div className="detail-description">{getUVDescription(weather.uvi ?? 0)}</div>
        <div className="uv-scale">
          <div
            className="uv-indicator"
            style={{ left: `${Math.min((weather.uvi ?? 0) / 11 * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Sunrise */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">🌅</span>
          <span className="detail-label">SUNRISE</span>
        </div>
        <div className="detail-value large">{formatTime(weather.sunrise)}</div>
        <div className="detail-description">
          Sunset: {formatTime(weather.sunset)}
        </div>
      </div>

      {/* Wind */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">💨</span>
          <span className="detail-label">WIND</span>
        </div>
        <div className="wind-compass">
          <div
            className="compass-needle"
            style={{ transform: `rotate(${weather.wind_deg}deg)` }}
          />
          <div className="compass-center">
            <div className="wind-speed">{Math.round(weather.wind_speed)}</div>
            <div className="wind-unit">mph</div>
          </div>
        </div>
        <div className="detail-description">
          {getWindDirection(weather.wind_deg)}
          {weather.wind_gust && ` • Gusts ${Math.round(weather.wind_gust)} mph`}
        </div>
      </div>

      {/* Feels Like */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">🌡️</span>
          <span className="detail-label">FEELS LIKE</span>
        </div>
        <div className="detail-value">{Math.round(weather.feels_like)}°</div>
        <div className="detail-description">
          {weather.feels_like > weather.temp
            ? 'Humidity is making it feel warmer'
            : weather.feels_like < weather.temp
            ? 'Wind is making it feel cooler'
            : 'Similar to the actual temperature'}
        </div>
      </div>

      {/* Humidity */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">💧</span>
          <span className="detail-label">HUMIDITY</span>
        </div>
        <div className="detail-value">{weather.humidity}%</div>
        <div className="humidity-bar">
          <div
            className="humidity-fill"
            style={{ height: `${weather.humidity}%` }}
          />
        </div>
        <div className="detail-description">
          {weather.dew_point !== undefined && `Dew point: ${Math.round(weather.dew_point)}°`}
        </div>
      </div>

      {/* Visibility */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">👁️</span>
          <span className="detail-label">VISIBILITY</span>
        </div>
        <div className="detail-value">
          {(weather.visibility / 1609.34).toFixed(1)} mi
        </div>
        <div className="detail-description">{getVisibilityDescription(weather.visibility)}</div>
      </div>

      {/* Pressure */}
      <div className="glass-card detail-card">
        <div className="detail-header">
          <span className="detail-icon">📊</span>
          <span className="detail-label">PRESSURE</span>
        </div>
        <div className="detail-value">{(weather.pressure * 0.02953).toFixed(2)}</div>
        <div className="detail-description">inHg</div>
        <div className="pressure-gauge">
          <div
            className="pressure-indicator"
            style={{
              left: `${Math.min(Math.max((weather.pressure - 980) / 60 * 100, 0), 100)}%`
            }}
          />
        </div>
      </div>

      {/* Air Quality */}
      {airQuality && (
        <div className="glass-card detail-card">
          <div className="detail-header">
            <span className="detail-icon">🌬️</span>
            <span className="detail-label">AIR QUALITY</span>
          </div>
          <div className="detail-value">{airQuality.aqi}</div>
          <div className="detail-description">{getAQIDescription(airQuality.aqi)}</div>
          <div className="aqi-scale">
            <div
              className="aqi-indicator"
              style={{ left: `${(airQuality.aqi - 1) / 4 * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
