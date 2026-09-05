import { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';

const initialForm = {
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  temperature: '',
  humidity: '',
  ph: '',
  rainfall: '',
};

export default function CropRecommendation() {
  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/crops/history');
      setHistory(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/crops/recommend', formData);
      setResult(data.data);
      fetchHistory(); // refresh history list with the new entry
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Crop Recommendation Engine</h2>
      <p className="subtitle">
        Enter your soil and climate parameters to get a recommended crop.
      </p>

      <form onSubmit={handleSubmit} className="crop-form">
        <div className="form-grid">
          <div>
            <label>Nitrogen (N, kg/ha)</label>
            <input type="number" name="nitrogen" value={formData.nitrogen} onChange={handleChange} required />
          </div>
          <div>
            <label>Phosphorus (P, kg/ha)</label>
            <input type="number" name="phosphorus" value={formData.phosphorus} onChange={handleChange} required />
          </div>
          <div>
            <label>Potassium (K, kg/ha)</label>
            <input type="number" name="potassium" value={formData.potassium} onChange={handleChange} required />
          </div>
          <div>
            <label>Temperature (°C)</label>
            <input type="number" name="temperature" value={formData.temperature} onChange={handleChange} required />
          </div>
          <div>
            <label>Humidity (%)</label>
            <input type="number" name="humidity" value={formData.humidity} onChange={handleChange} required />
          </div>
          <div>
            <label>Soil pH</label>
            <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} required />
          </div>
          <div>
            <label>Rainfall (mm)</label>
            <input type="number" name="rainfall" value={formData.rainfall} onChange={handleChange} required />
          </div>
        </div>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Analyzing...' : 'Get Recommendation'}
        </button>
      </form>

      {loading && <Loader />}

      {result && (
        <div className="result-card">
          <h3>Recommended Crop: {result.recommendedCrop}</h3>
          <p>Confidence: {result.confidence.toFixed(0)}%</p>
        </div>
      )}

      <div className="history-section">
        <h3>Your Recommendation History</h3>
        {history.length === 0 ? (
          <p>No history yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Crop</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h._id}>
                  <td>{new Date(h.createdAt).toLocaleDateString()}</td>
                  <td>{h.recommendedCrop}</td>
                  <td>{h.confidence.toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
