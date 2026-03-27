import { Cloud, CloudOff, Droplets, Gauge, Search, Wind } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type WeatherData,
  getCoordinates,
  getDayLabel,
  getWeather,
  getWeatherBackground,
  getWeatherEmoji,
} from "./weatherService";
import "./App.css";

export default function App() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [bgClass, setBgClass] = useState("bg-sunny");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("London");
  const [isDemoMode, setIsDemoMode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchWeather = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const coords = await getCoordinates(city);
      const data = await getWeather(
        coords.lat,
        coords.lon,
        coords.name,
        coords.country,
      );
      setWeatherData(data);
      setBgClass(getWeatherBackground(data.current.conditionCode));
      setIsDemoMode(false);
    } catch (e: any) {
      const msg = e?.message ?? "";
      if (msg === "CITY_NOT_FOUND") {
        setError("City not found. Please check the spelling and try again.");
      } else if (
        msg === "API_ERROR" ||
        msg.toLowerCase().includes("401") ||
        msg.toLowerCase().includes("403")
      ) {
        setIsDemoMode(true);
        setWeatherData(getDemoData(city));
        setBgClass("bg-sunny");
        setError(null);
      } else if (
        msg.toLowerCase().includes("fetch") ||
        msg.toLowerCase().includes("network")
      ) {
        setError("Unable to connect. Please check your internet connection.");
      } else {
        setIsDemoMode(true);
        setWeatherData(getDemoData(city));
        setBgClass("bg-sunny");
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather("London");
  }, [fetchWeather]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) fetchWeather(searchInput.trim());
  };

  const current = weatherData?.current;
  const daily = weatherData?.daily ?? [];

  return (
    <div className={`weather-app ${bgClass}`}>
      {/* Animated overlay */}
      <div className="bg-overlay" />

      {/* Header */}
      <header className="weather-header">
        <div className="header-logo">
          <Cloud size={26} strokeWidth={1.8} className="logo-icon" />
          <span className="logo-text">WeatherGlass</span>
        </div>
        <form
          className="search-form"
          onSubmit={handleSearch}
          data-ocid="search.panel"
        >
          <div className="search-pill">
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search city..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              data-ocid="search.input"
              aria-label="Search city"
            />
            <button
              type="submit"
              className="search-btn"
              data-ocid="search.submit_button"
              aria-label="Search"
            >
              <Search size={17} />
            </button>
          </div>
        </form>
      </header>

      {/* Main */}
      <main className="weather-main">
        {/* API Key Note */}
        <div className="api-note" data-ocid="api.panel">
          <span>🔑</span>
          <span>
            Add your OpenWeatherMap API key in <code>weatherConfig.ts</code> to
            enable live data.
          </span>
          {isDemoMode && <span className="demo-badge">Demo Mode</span>}
        </div>

        {/* Loading */}
        <AnimatePresence>
          {loading && (
            <motion.div
              className="loading-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              data-ocid="weather.loading_state"
            >
              <div className="spinner" />
              <p className="loading-text">Fetching weather…</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="error-card glass-card"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              data-ocid="weather.error_state"
            >
              <CloudOff size={32} className="error-icon" />
              <p>{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Weather Card */}
        <AnimatePresence>
          {current && !loading && (
            <motion.div
              className="current-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              key={`${current.cityName}-${current.temp}`}
              data-ocid="weather.card"
            >
              <div className="current-main">
                <div className="current-left">
                  <div className="current-location">
                    {current.cityName}, {current.country}
                  </div>
                  <div className="current-temp">
                    {current.temp}
                    <span className="temp-unit">°C</span>
                  </div>
                  <div className="current-condition">
                    <span className="condition-emoji">
                      {getWeatherEmoji(current.conditionCode)}
                    </span>
                    <span>{current.description}</span>
                  </div>
                </div>
                <div className="current-icon-big">
                  {getWeatherEmoji(current.conditionCode)}
                </div>
              </div>
              <div className="stat-chips">
                <div className="stat-chip" data-ocid="weather.humidity.panel">
                  <Droplets size={16} className="stat-icon" />
                  <span className="stat-label">Humidity</span>
                  <span className="stat-value">{current.humidity}%</span>
                </div>
                <div className="stat-chip" data-ocid="weather.wind.panel">
                  <Wind size={16} className="stat-icon" />
                  <span className="stat-label">Wind</span>
                  <span className="stat-value">{current.windSpeed} km/h</span>
                </div>
                <div className="stat-chip" data-ocid="weather.pressure.panel">
                  <Gauge size={16} className="stat-icon" />
                  <span className="stat-label">Pressure</span>
                  <span className="stat-value">{current.pressure} hPa</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 7-Day Forecast */}
        {daily.length > 0 && !loading && (
          <motion.section
            className="forecast-section"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
            data-ocid="forecast.section"
          >
            <h2 className="forecast-title">7-Day Forecast</h2>
            <ul className="forecast-row">
              {daily.map((day, i) => (
                <motion.li
                  key={day.dt}
                  className={`forecast-card forecast-card--${i}`}
                  whileHover={{ y: -6, scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  data-ocid={`forecast.item.${i + 1}`}
                >
                  <span className="fc-day">{getDayLabel(day.dt, i === 0)}</span>
                  <span className="fc-icon">
                    {getWeatherEmoji(day.conditionCode)}
                  </span>
                  <div className="fc-temps">
                    <span className="fc-high">{day.tempMax}°</span>
                    <span className="fc-sep">/</span>
                    <span className="fc-low">{day.tempMin}°</span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        )}

        {/* Empty state */}
        {!current && !loading && !error && (
          <div
            className="empty-card glass-card"
            data-ocid="weather.empty_state"
          >
            <p>Enter a city name above to get the weather.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="weather-footer">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

// Demo data when API key isn't configured
function getDemoData(city: string): WeatherData {
  const now = Math.floor(Date.now() / 1000);
  const day = 86400;
  return {
    current: {
      temp: 22,
      feelsLike: 20,
      humidity: 62,
      windSpeed: 14.4,
      pressure: 1013,
      description: "Clear Sky",
      conditionCode: 800,
      icon: "01d",
      cityName: city || "London",
      country: "UK",
    },
    daily: [
      {
        dt: now,
        tempMax: 24,
        tempMin: 16,
        description: "Clear Sky",
        conditionCode: 800,
        icon: "01d",
      },
      {
        dt: now + day,
        tempMax: 21,
        tempMin: 14,
        description: "Partly Cloudy",
        conditionCode: 802,
        icon: "02d",
      },
      {
        dt: now + day * 2,
        tempMax: 18,
        tempMin: 12,
        description: "Light Rain",
        conditionCode: 500,
        icon: "10d",
      },
      {
        dt: now + day * 3,
        tempMax: 15,
        tempMin: 10,
        description: "Thunderstorm",
        conditionCode: 211,
        icon: "11d",
      },
      {
        dt: now + day * 4,
        tempMax: 19,
        tempMin: 13,
        description: "Overcast",
        conditionCode: 804,
        icon: "04d",
      },
      {
        dt: now + day * 5,
        tempMax: 23,
        tempMin: 15,
        description: "Sunny",
        conditionCode: 800,
        icon: "01d",
      },
      {
        dt: now + day * 6,
        tempMax: 25,
        tempMin: 17,
        description: "Clear Sky",
        conditionCode: 800,
        icon: "01d",
      },
    ],
  };
}
