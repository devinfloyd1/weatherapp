import { WeatherCondition } from '../types/weather';

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

// Map OpenWeatherMap icon codes to SF Symbols / emoji for a native feel
const iconMap: Record<string, string> = {
  '01d': '☀️', // clear sky day
  '01n': '🌙', // clear sky night
  '02d': '⛅', // few clouds day
  '02n': '☁️', // few clouds night
  '03d': '☁️', // scattered clouds
  '03n': '☁️',
  '04d': '☁️', // broken clouds
  '04n': '☁️',
  '09d': '🌧️', // shower rain
  '09n': '🌧️',
  '10d': '🌦️', // rain day
  '10n': '🌧️', // rain night
  '11d': '⛈️', // thunderstorm
  '11n': '⛈️',
  '13d': '❄️', // snow
  '13n': '❄️',
  '50d': '🌫️', // mist
  '50n': '🌫️',
};

const sizeStyles = {
  small: { fontSize: '24px' },
  medium: { fontSize: '48px' },
  large: { fontSize: '96px' },
};

export function WeatherIcon({ condition, size = 'medium', className = '' }: WeatherIconProps) {
  const emoji = iconMap[condition.icon] || '🌡️';

  return (
    <span
      className={`weather-icon ${className}`}
      style={sizeStyles[size]}
      role="img"
      aria-label={condition.description}
    >
      {emoji}
    </span>
  );
}

// Custom SVG icons for more detailed weather representation
export function AnimatedWeatherIcon({ condition, isDay = true }: { condition: string; isDay?: boolean }) {
  const getIcon = () => {
    const main = condition.toLowerCase();

    if (main === 'clear') {
      return isDay ? <SunIcon /> : <MoonIcon />;
    }
    if (main === 'clouds') {
      return <CloudIcon />;
    }
    if (main === 'rain' || main === 'drizzle') {
      return <RainIcon />;
    }
    if (main === 'thunderstorm') {
      return <ThunderstormIcon />;
    }
    if (main === 'snow') {
      return <SnowIcon />;
    }
    if (['mist', 'fog', 'haze', 'smoke', 'dust', 'sand', 'ash'].includes(main)) {
      return <MistIcon />;
    }
    return isDay ? <SunIcon /> : <MoonIcon />;
  };

  return <div className="animated-weather-icon">{getIcon()}</div>;
}

function SunIcon() {
  return (
    <svg viewBox="0 0 100 100" className="sun-icon">
      <defs>
        <linearGradient id="sunGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#FFA500" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="20" fill="url(#sunGradient)" className="sun-core" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <line
          key={i}
          x1="50"
          y1="50"
          x2={50 + 35 * Math.cos((angle * Math.PI) / 180)}
          y2={50 + 35 * Math.sin((angle * Math.PI) / 180)}
          stroke="#FFD700"
          strokeWidth="3"
          strokeLinecap="round"
          className="sun-ray"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 100 100" className="moon-icon">
      <defs>
        <linearGradient id="moonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E8E8E8" />
          <stop offset="100%" stopColor="#B8B8B8" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="25" fill="url(#moonGradient)" />
      <circle cx="60" cy="50" r="22" fill="#1a1a2e" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg viewBox="0 0 100 100" className="cloud-icon">
      <defs>
        <linearGradient id="cloudGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d4d4d4" />
        </linearGradient>
      </defs>
      <g className="cloud-group">
        <circle cx="35" cy="55" r="20" fill="url(#cloudGradient)" />
        <circle cx="55" cy="45" r="25" fill="url(#cloudGradient)" />
        <circle cx="70" cy="55" r="18" fill="url(#cloudGradient)" />
        <rect x="30" y="50" width="45" height="25" fill="url(#cloudGradient)" />
      </g>
    </svg>
  );
}

function RainIcon() {
  return (
    <svg viewBox="0 0 100 100" className="rain-icon">
      <defs>
        <linearGradient id="rainCloudGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8a8a8a" />
          <stop offset="100%" stopColor="#5a5a5a" />
        </linearGradient>
      </defs>
      <g className="rain-cloud">
        <circle cx="35" cy="35" r="15" fill="url(#rainCloudGradient)" />
        <circle cx="50" cy="28" r="18" fill="url(#rainCloudGradient)" />
        <circle cx="65" cy="35" r="14" fill="url(#rainCloudGradient)" />
        <rect x="30" y="32" width="40" height="18" fill="url(#rainCloudGradient)" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={30 + i * 10}
          y1="55"
          x2={25 + i * 10}
          y2="75"
          stroke="#64B5F6"
          strokeWidth="2"
          strokeLinecap="round"
          className="rain-drop"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </svg>
  );
}

function ThunderstormIcon() {
  return (
    <svg viewBox="0 0 100 100" className="storm-icon">
      <defs>
        <linearGradient id="stormCloudGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4a4a4a" />
          <stop offset="100%" stopColor="#2a2a2a" />
        </linearGradient>
      </defs>
      <g className="storm-cloud">
        <circle cx="35" cy="30" r="15" fill="url(#stormCloudGradient)" />
        <circle cx="50" cy="23" r="18" fill="url(#stormCloudGradient)" />
        <circle cx="65" cy="30" r="14" fill="url(#stormCloudGradient)" />
        <rect x="30" y="27" width="40" height="18" fill="url(#stormCloudGradient)" />
      </g>
      <polygon
        points="50,45 42,65 48,65 44,85 58,58 51,58 56,45"
        fill="#FFD700"
        className="lightning"
      />
    </svg>
  );
}

function SnowIcon() {
  return (
    <svg viewBox="0 0 100 100" className="snow-icon">
      <defs>
        <linearGradient id="snowCloudGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#c0c0c0" />
          <stop offset="100%" stopColor="#909090" />
        </linearGradient>
      </defs>
      <g className="snow-cloud">
        <circle cx="35" cy="30" r="15" fill="url(#snowCloudGradient)" />
        <circle cx="50" cy="23" r="18" fill="url(#snowCloudGradient)" />
        <circle cx="65" cy="30" r="14" fill="url(#snowCloudGradient)" />
        <rect x="30" y="27" width="40" height="18" fill="url(#snowCloudGradient)" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          cx={30 + i * 10}
          cy={55 + (i % 2) * 10}
          r="3"
          fill="#fff"
          className="snowflake"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

function MistIcon() {
  return (
    <svg viewBox="0 0 100 100" className="mist-icon">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x="20"
          y={30 + i * 12}
          width="60"
          height="4"
          rx="2"
          fill={`rgba(200, 200, 200, ${0.8 - i * 0.15})`}
          className="mist-line"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </svg>
  );
}
