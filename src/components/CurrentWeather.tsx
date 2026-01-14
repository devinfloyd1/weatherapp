import { CurrentWeather as CurrentWeatherType, GeoLocation } from '../types/weather';
import { AnimatedWeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  weather: CurrentWeatherType;
  location: GeoLocation | null;
  timezone_offset: number;
}

export function CurrentWeather({ weather, location, timezone_offset }: CurrentWeatherProps) {
  const now = new Date();
  const localTime = new Date(now.getTime() + timezone_offset * 1000);
  const isDay = localTime.getHours() >= 6 && localTime.getHours() < 20;

  const formatTemp = (temp: number) => Math.round(temp);

  const getLocationName = () => {
    if (!location) return 'Loading...';
    if (location.state && location.country === 'US') {
      return `${location.name}, ${location.state}`;
    }
    return location.name;
  };

  return (
    <div className="current-weather">
      <div className="location-name">{getLocationName()}</div>

      <div className="current-temp">
        {formatTemp(weather.temp)}°
      </div>

      <div className="weather-condition">
        {weather.weather[0].main}
      </div>

      <div className="temp-range">
        H:{formatTemp(weather.temp_max)}° L:{formatTemp(weather.temp_min)}°
      </div>

      <div className="weather-icon-hero">
        <AnimatedWeatherIcon
          condition={weather.weather[0].main}
          isDay={isDay}
        />
      </div>
    </div>
  );
}
