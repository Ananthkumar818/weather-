import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [city, setCity] = useState('Hyderabad');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const res = await axios.get('http://127.0.0.1:8000/api/weather/', {
        params: { city }
      });
      setWeather(res.data);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Unable to fetch weather. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchWeather();
    }
  };

  return (
    <div className="app">
      <div className="weather-card">
        <h1 className="title">🌤 Real-time Weather</h1>
        <p className="subtitle">Enter your city to see current conditions</p>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button onClick={fetchWeather} disabled={loading}>
            {loading ? 'Loading...' : 'Get Weather'}
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {weather && (
          <div className="weather-info">
            <h2>
              {weather.city}, {weather.country}
            </h2>
            <div className="main-temp">
              <span className="temp">
                {Math.round(weather.temperature)}°C
              </span>
              <span className="feels">
                feels like {Math.round(weather.feels_like)}°C
              </span>
            </div>

            <div className="details-grid">
              <div className="detail">
                <span className="label">Condition</span>
                <span className="value">
                  {weather.weather_main} ({weather.weather_description})
                </span>
              </div>
              <div className="detail">
                <span className="label">Humidity</span>
                <span className="value">{weather.humidity}%</span>
              </div>
              <div className="detail">
                <span className="label">Wind Speed</span>
                <span className="value">{weather.wind_speed} m/s</span>
              </div>
              <div className="detail">
                <span className="label">Pressure</span>
                <span className="value">{weather.pressure} hPa</span>
              </div>
            </div>

            {weather.icon && (
              <div className="icon-row">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                  alt={weather.weather_description}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
