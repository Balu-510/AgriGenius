import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.put('/auth/profile', formData);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="page-container">
      <h2>My Profile</h2>
      <form onSubmit={handleSubmit} className="crop-form">
        <label>Email (read-only)</label>
        <input value={user?.email} disabled />
        <label>Name</label>
        <input name="name" value={formData.name} onChange={handleChange} />
        <label>Phone</label>
        <input name="phone" value={formData.phone} onChange={handleChange} />
        {message && <p className="success-text">{message}</p>}
        {error && <p className="error-text">{error}</p>}
        <button type="submit">Save Changes</button>
      </form>
    </div>
  );
}
