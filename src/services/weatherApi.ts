import { WeatherData, GeoLocation, AirQuality } from '../types/weather';

// OpenWeatherMap API - Free tier supports current weather, 5-day forecast
// For full features, we'll use a combination of endpoints
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || 'demo';
const BASE_URL = 'https://api.openweathermap.org';

export async function getCurrentWeatherAndForecast(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial' = 'imperial'
): Promise<WeatherData> {
  // Use One Call API 3.0 for comprehensive data
  const response = await fetch(
    `${BASE_URL}/data/3.0/onecall?lat=${lat}&lon=${lon}&units=${units}&exclude=minutely,alerts&appid=${API_KEY}`
  );

  if (!response.ok) {
    // Fallback to 2.5 API if 3.0 is not available
    return getFallbackWeatherData(lat, lon, units);
  }

  const data = await response.json();

  return {
    current: {
      temp: data.current.temp,
      feels_like: data.current.feels_like,
      temp_min: data.daily[0].temp.min,
      temp_max: data.daily[0].temp.max,
      humidity: data.current.humidity,
      pressure: data.current.pressure,
      visibility: data.current.visibility,
      wind_speed: data.current.wind_speed,
      wind_deg: data.current.wind_deg,
      wind_gust: data.current.wind_gust,
      clouds: data.current.clouds,
      uvi: data.current.uvi,
      dew_point: data.current.dew_point,
      weather: data.current.weather,
      sunrise: data.current.sunrise,
      sunset: data.current.sunset,
      dt: data.current.dt,
    },
    hourly: data.hourly.slice(0, 24).map((hour: Record<string, unknown>) => ({
      dt: hour.dt,
      temp: hour.temp,
      feels_like: hour.feels_like,
      humidity: hour.humidity,
      weather: hour.weather,
      pop: hour.pop,
      wind_speed: hour.wind_speed,
    })),
    daily: data.daily.slice(0, 10).map((day: Record<string, unknown>) => ({
      dt: day.dt,
      temp: day.temp,
      feels_like: day.feels_like,
      humidity: day.humidity,
      weather: day.weather,
      pop: day.pop,
      wind_speed: day.wind_speed,
      sunrise: day.sunrise,
      sunset: day.sunset,
      uvi: day.uvi,
      summary: day.summary,
    })),
    timezone: data.timezone,
    timezone_offset: data.timezone_offset,
    lat,
    lon,
  };
}

async function getFallbackWeatherData(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial'
): Promise<WeatherData> {
  // Fetch current weather and 5-day forecast in parallel
  const [currentRes, forecastRes] = await Promise.all([
    fetch(`${BASE_URL}/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`),
    fetch(`${BASE_URL}/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`),
  ]);

  if (!currentRes.ok || !forecastRes.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const [current, forecast] = await Promise.all([
    currentRes.json(),
    forecastRes.json(),
  ]);

  // Process 5-day forecast into hourly and daily
  const hourlyData = forecast.list.slice(0, 8).map((item: Record<string, unknown>) => ({
    dt: item.dt,
    temp: (item.main as Record<string, number>).temp,
    feels_like: (item.main as Record<string, number>).feels_like,
    humidity: (item.main as Record<string, number>).humidity,
    weather: item.weather,
    pop: item.pop || 0,
    wind_speed: (item.wind as Record<string, number>).speed,
  }));

  // Group forecast by day for daily data
  const dailyMap = new Map<string, Record<string, unknown>[]>();
  forecast.list.forEach((item: Record<string, unknown>) => {
    const date = new Date((item.dt as number) * 1000).toDateString();
    if (!dailyMap.has(date)) {
      dailyMap.set(date, []);
    }
    dailyMap.get(date)!.push(item);
  });

  const dailyData = Array.from(dailyMap.entries()).slice(0, 10).map(([, items]) => {
    const temps = items.map(i => (i.main as Record<string, number>).temp);
    const firstItem = items[0];
    return {
      dt: firstItem.dt as number,
      temp: {
        min: Math.min(...temps),
        max: Math.max(...temps),
        day: temps[Math.floor(temps.length / 2)],
        night: temps[0],
      },
      feels_like: {
        day: (firstItem.main as Record<string, number>).feels_like,
        night: (firstItem.main as Record<string, number>).feels_like,
      },
      humidity: (firstItem.main as Record<string, number>).humidity,
      weather: firstItem.weather as WeatherData['daily'][0]['weather'],
      pop: Math.max(...items.map(i => (i.pop as number) || 0)),
      wind_speed: (firstItem.wind as Record<string, number>).speed,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      uvi: 0,
    };
  });

  return {
    current: {
      temp: current.main.temp,
      feels_like: current.main.feels_like,
      temp_min: current.main.temp_min,
      temp_max: current.main.temp_max,
      humidity: current.main.humidity,
      pressure: current.main.pressure,
      visibility: current.visibility,
      wind_speed: current.wind.speed,
      wind_deg: current.wind.deg,
      wind_gust: current.wind.gust,
      clouds: current.clouds.all,
      weather: current.weather,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      dt: current.dt,
    },
    hourly: hourlyData,
    daily: dailyData,
    timezone: forecast.city.timezone,
    timezone_offset: forecast.city.timezone / 3600,
    lat,
    lon,
  };
}

export async function searchLocations(query: string): Promise<GeoLocation[]> {
  const response = await fetch(
    `${BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
  );

  if (!response.ok) {
    throw new Error('Failed to search locations');
  }

  return response.json();
}

export async function getLocationByCoords(lat: number, lon: number): Promise<GeoLocation | null> {
  const response = await fetch(
    `${BASE_URL}/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${API_KEY}`
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data[0] || null;
}

export async function getAirQuality(lat: number, lon: number): Promise<AirQuality | null> {
  const response = await fetch(
    `${BASE_URL}/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const components = data.list[0]?.components;

  if (!components) return null;

  return {
    aqi: data.list[0].main.aqi,
    co: components.co,
    no2: components.no2,
    o3: components.o3,
    pm2_5: components.pm2_5,
    pm10: components.pm10,
  };
}

export function getWeatherIconUrl(iconCode: string, size: '2x' | '4x' = '2x'): string {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
}
