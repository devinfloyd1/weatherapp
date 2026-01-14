import { DailyForecast as DailyForecastType } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastType[];
  timezone_offset: number;
}

export function DailyForecast({ daily, timezone_offset }: DailyForecastProps) {
  const formatDay = (timestamp: number, index: number) => {
    if (index === 0) return 'Today';
    const date = new Date((timestamp + timezone_offset) * 1000);
    return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  };

  const formatTemp = (temp: number) => Math.round(temp);

  // Calculate temperature range for the bar visualization
  const allTemps = daily.flatMap(d => [d.temp.min, d.temp.max]);
  const globalMin = Math.min(...allTemps);
  const globalMax = Math.max(...allTemps);
  const range = globalMax - globalMin;

  const getBarStyle = (min: number, max: number) => {
    const leftPercent = ((min - globalMin) / range) * 100;
    const widthPercent = ((max - min) / range) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 10)}%`,
    };
  };

  // Get gradient color based on temperature
  const getGradient = (min: number, max: number) => {
    const avgTemp = (min + max) / 2;

    // Temperature color scale (Fahrenheit)
    if (avgTemp < 32) return 'linear-gradient(90deg, #64B5F6, #90CAF9)'; // Cold/Freezing
    if (avgTemp < 50) return 'linear-gradient(90deg, #4FC3F7, #81D4FA)'; // Cool
    if (avgTemp < 65) return 'linear-gradient(90deg, #4DD0E1, #80DEEA)'; // Mild
    if (avgTemp < 75) return 'linear-gradient(90deg, #AED581, #C5E1A5)'; // Pleasant
    if (avgTemp < 85) return 'linear-gradient(90deg, #FFD54F, #FFE082)'; // Warm
    if (avgTemp < 95) return 'linear-gradient(90deg, #FFB74D, #FFCC80)'; // Hot
    return 'linear-gradient(90deg, #FF8A65, #FFAB91)'; // Very Hot
  };

  return (
    <div className="glass-card daily-forecast">
      <div className="card-header">
        <span className="card-icon">📅</span>
        <span className="card-title">10-DAY FORECAST</span>
      </div>
      <div className="daily-list">
        {daily.map((day, index) => (
          <div key={day.dt} className="daily-item">
            <div className="day-name">{formatDay(day.dt, index)}</div>

            <div className="day-icon">
              {day.pop > 0.3 && (
                <span className="pop-text">{Math.round(day.pop * 100)}%</span>
              )}
              <WeatherIcon condition={day.weather[0]} size="small" />
            </div>

            <div className="day-temps">
              <span className="temp-low">{formatTemp(day.temp.min)}°</span>

              <div className="temp-bar-container">
                <div
                  className="temp-bar"
                  style={{
                    ...getBarStyle(day.temp.min, day.temp.max),
                    background: getGradient(day.temp.min, day.temp.max),
                  }}
                />
              </div>

              <span className="temp-high">{formatTemp(day.temp.max)}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
