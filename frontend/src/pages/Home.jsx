import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <h1>Smart Farming, Simplified 🌾</h1>
        <p>
          Agri Genius helps farmers get data-driven crop recommendations,
          sell their produce directly to buyers, track local weather, and
          connect with a community of fellow farmers.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn-primary">
            Get Started
          </Link>
          <Link to="/marketplace" className="btn-secondary">
            Browse Marketplace
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <h3>🧪 Crop Recommendation</h3>
          <p>
            Enter your soil nutrients (N-P-K), pH, temperature, humidity and
            rainfall to get an instant, explainable crop suggestion.
          </p>
        </div>
        <div className="feature-card">
          <h3>🛒 Marketplace</h3>
          <p>
            List your harvest for sale or browse fresh produce directly from
            farmers near you — no middlemen.
          </p>
        </div>
        <div className="feature-card">
          <h3>👥 Community</h3>
          <p>
            Ask questions, share tips, and learn from other farmers in the
            discussion forum.
          </p>
        </div>
        <div className="feature-card">
          <h3>☀️ Live Weather</h3>
          <p>
            Check current conditions for your location to plan irrigation
            and harvesting.
          </p>
        </div>
      </section>
    </div>
  );
}
