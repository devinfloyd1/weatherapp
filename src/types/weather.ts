export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface CurrentWeather {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  clouds: number;
  uvi?: number;
  dew_point?: number;
  weather: WeatherCondition[];
  sunrise: number;
  sunset: number;
  dt: number;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  feels_like: number;
  humidity: number;
  weather: WeatherCondition[];
  pop: number; // probability of precipitation
  wind_speed: number;
}

export interface DailyForecast {
  dt: number;
  temp: {
    min: number;
    max: number;
    day: number;
    night: number;
  };
  feels_like: {
    day: number;
    night: number;
  };
  humidity: number;
  weather: WeatherCondition[];
  pop: number;
  wind_speed: number;
  sunrise: number;
  sunset: number;
  uvi: number;
  summary?: string;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  timezone: string;
  timezone_offset: number;
  lat: number;
  lon: number;
}

export interface GeoLocation {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export interface AirQuality {
  aqi: number;
  co: number;
  no2: number;
  o3: number;
  pm2_5: number;
  pm10: number;
}

export type WeatherType =
  | 'clear'
  | 'clouds'
  | 'rain'
  | 'drizzle'
  | 'thunderstorm'
  | 'snow'
  | 'mist'
  | 'fog'
  | 'haze';

export interface SavedLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
