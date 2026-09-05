import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🌾 Agri Genius
      </Link>
      <div className="navbar-links">
        <Link to="/marketplace">Marketplace</Link>
        <Link to="/community">Community</Link>
        {user ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/advisor">AI Advisor</Link>
            <Link to="/crop-recommendation">Crop Advisor</Link>
            <span className="navbar-user">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} className="btn-link">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn-primary-sm">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
