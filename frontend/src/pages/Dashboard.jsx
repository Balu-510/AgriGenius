import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [historyCount, setHistoryCount] = useState(0);
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(user?.location?.district || 'Hyderabad');

  useEffect(() => {
    api
      .get('/crops/history')
      .then(({ data }) => setHistoryCount(data.count))
      .catch(() => {});
  }, []);

  const fetchWeather = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.get('/weather', { params: { city } });
      setWeather(data.data);
    } catch (err) {
      setWeather({ error: err.response?.data?.message || 'Could not fetch weather' });
    }
  };

  return (
    <div className="page-container">
      <h2>Welcome back, {user?.name}!</h2>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Crop Recommendations</h3>
          <p>You've made {historyCount} recommendation requests.</p>
          <Link to="/crop-recommendation">Get a new recommendation →</Link>
        </div>

        <div className="dashboard-card">
          <h3>Local Weather</h3>
          <form onSubmit={fetchWeather} className="inline-form">
            <input value={city} onChange={(e) => setCity(e.target.value)} />
            <button type="submit">Check</button>
          </form>
          {weather && !weather.error && (
            <p>
              {weather.city}: {weather.temperature}°C, {weather.description},
              humidity {weather.humidity}%
            </p>
          )}
          {weather?.error && <p className="error-text">{weather.error}</p>}
        </div>

        <div className="dashboard-card">
          <h3>Marketplace</h3>
          <p>Manage your listings or browse what others are selling.</p>
          <Link to="/marketplace">Go to Marketplace →</Link>
        </div>

        <div className="dashboard-card">
          <h3>Community</h3>
          <p>Ask a question or share advice with fellow farmers.</p>
          <Link to="/community">Go to Community →</Link>
        </div>
      </div>
    </div>
  );
}
