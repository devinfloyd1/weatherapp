import { HourlyForecast as HourlyForecastType } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastType[];
  timezone_offset: number;
  sunrise: number;
  sunset: number;
}

export function HourlyForecast({ hourly, timezone_offset, sunrise, sunset }: HourlyForecastProps) {
  const formatHour = (timestamp: number) => {
    const date = new Date((timestamp + timezone_offset) * 1000);
    const hours = date.getUTCHours();
    const now = new Date();
    const currentHour = new Date((now.getTime() / 1000 + timezone_offset) * 1000).getUTCHours();

    if (hours === currentHour) return 'Now';

    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}${ampm}`;
  };

  const formatTemp = (temp: number) => Math.round(temp);

  // Create timeline with sunrise/sunset events
  const createTimeline = () => {
    const events: Array<{
      type: 'hour' | 'sunrise' | 'sunset';
      timestamp: number;
      data?: HourlyForecastType;
    }> = [];

    // Add hourly data
    hourly.slice(0, 24).forEach((hour) => {
      events.push({ type: 'hour', timestamp: hour.dt, data: hour });
    });

    // Add sunrise/sunset if within the next 24 hours
    const now = Date.now() / 1000;
    const next24h = now + 24 * 60 * 60;

    // Today's sunrise/sunset
    if (sunrise > now && sunrise < next24h) {
      events.push({ type: 'sunrise', timestamp: sunrise });
    }
    if (sunset > now && sunset < next24h) {
      events.push({ type: 'sunset', timestamp: sunset });
    }

    // Tomorrow's sunrise/sunset
    const tomorrowSunrise = sunrise + 24 * 60 * 60;
    const tomorrowSunset = sunset + 24 * 60 * 60;
    if (tomorrowSunrise > now && tomorrowSunrise < next24h) {
      events.push({ type: 'sunrise', timestamp: tomorrowSunrise });
    }
    if (tomorrowSunset > now && tomorrowSunset < next24h) {
      events.push({ type: 'sunset', timestamp: tomorrowSunset });
    }

    // Sort by timestamp
    events.sort((a, b) => a.timestamp - b.timestamp);

    return events;
  };

  const timeline = createTimeline();

  return (
    <div className="glass-card hourly-forecast">
      <div className="card-header">
        <span className="card-icon">🕐</span>
        <span className="card-title">HOURLY FORECAST</span>
      </div>
      <div className="hourly-scroll">
        {timeline.map((event, index) => {
          if (event.type === 'sunrise') {
            return (
              <div key={`sunrise-${index}`} className="hourly-item sunrise-sunset">
                <div className="hour-label">{formatHour(event.timestamp)}</div>
                <div className="sun-icon">🌅</div>
                <div className="sun-label">Sunrise</div>
              </div>
            );
          }
          if (event.type === 'sunset') {
            return (
              <div key={`sunset-${index}`} className="hourly-item sunrise-sunset">
                <div className="hour-label">{formatHour(event.timestamp)}</div>
                <div className="sun-icon">🌇</div>
                <div className="sun-label">Sunset</div>
              </div>
            );
          }
          const hour = event.data!;
          return (
            <div key={hour.dt} className="hourly-item">
              <div className="hour-label">{formatHour(hour.dt)}</div>
              <div className="hour-icon">
                {hour.pop > 0.3 && (
                  <div className="pop-indicator">{Math.round(hour.pop * 100)}%</div>
                )}
                <WeatherIcon condition={hour.weather[0]} size="small" />
              </div>
              <div className="hour-temp">{formatTemp(hour.temp)}°</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
