import { useState } from 'react';

// Captures location (via browser geolocation or manual entry) and soil
// profile, which get attached to every question sent to the advisor.
export default function LocationSoilForm({ onSubmit }) {
  const [location, setLocation] = useState({ state: '', district: '', lat: '', lon: '' });
  const [soil, setSoil] = useState({ type: 'loamy', ph: '', moisture: 'medium' });
  const [question, setQuestion] = useState('');
  const [locating, setLocating] = useState(false);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation((prev) => ({
          ...prev,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }));
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || !location.lat || !location.lon) return;
    onSubmit({
      question,
      location: {
        ...location,
        lat: Number(location.lat),
        lon: Number(location.lon),
      },
      soil: { ...soil, ph: soil.ph ? Number(soil.ph) : undefined },
    });
    setQuestion('');
  };

  return (
    <form onSubmit={handleSubmit} className="soil-form">
      <div className="form-row">
        <button type="button" onClick={useMyLocation} disabled={locating}>
          {locating ? 'Locating...' : '📍 Use my location'}
        </button>
        <input
          placeholder="Latitude"
          value={location.lat}
          onChange={(e) => setLocation({ ...location, lat: e.target.value })}
        />
        <input
          placeholder="Longitude"
          value={location.lon}
          onChange={(e) => setLocation({ ...location, lon: e.target.value })}
        />
      </div>

      <div className="form-row">
        <select value={soil.type} onChange={(e) => setSoil({ ...soil, type: e.target.value })}>
          <option value="loamy">Loamy soil</option>
          <option value="clay">Clay soil</option>
          <option value="sandy">Sandy soil</option>
          <option value="silty">Silty soil</option>
        </select>
        <input
          placeholder="Soil pH (e.g. 6.5)"
          value={soil.ph}
          onChange={(e) => setSoil({ ...soil, ph: e.target.value })}
        />
        <select value={soil.moisture} onChange={(e) => setSoil({ ...soil, moisture: e.target.value })}>
          <option value="low">Low moisture</option>
          <option value="medium">Medium moisture</option>
          <option value="high">High moisture</option>
        </select>
      </div>

      <div className="form-row">
        <input
          className="question-input"
          placeholder="Ask AgriGenius about your crop, pests, irrigation..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit">Ask</button>
      </div>
    </form>
  );
}
