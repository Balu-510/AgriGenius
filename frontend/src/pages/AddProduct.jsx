import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const initialForm = {
  name: '',
  category: 'grain',
  description: '',
  price: '',
  unit: 'kg',
  quantityAvailable: '',
  image: '',
  location: '',
};

export default function AddProduct() {
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/products', formData);
      navigate('/marketplace');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>List a Product for Sale</h2>
      <form onSubmit={handleSubmit} className="crop-form">
        <label>Product Name</label>
        <input name="name" value={formData.name} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={formData.category} onChange={handleChange}>
          <option value="grain">Grain</option>
          <option value="vegetable">Vegetable</option>
          <option value="fruit">Fruit</option>
          <option value="dairy">Dairy</option>
          <option value="seeds">Seeds</option>
          <option value="other">Other</option>
        </select>

        <label>Description</label>
        <textarea name="description" value={formData.description} onChange={handleChange} required />

        <div className="form-grid">
          <div>
            <label>Price (₹ per unit)</label>
            <input type="number" name="price" value={formData.price} onChange={handleChange} required />
          </div>
          <div>
            <label>Unit</label>
            <input name="unit" value={formData.unit} onChange={handleChange} />
          </div>
          <div>
            <label>Quantity Available</label>
            <input
              type="number"
              name="quantityAvailable"
              value={formData.quantityAvailable}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <label>Image URL (optional)</label>
        <input name="image" value={formData.image} onChange={handleChange} />

        <label>Location</label>
        <input name="location" value={formData.location} onChange={handleChange} />

        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Publishing...' : 'Publish Listing'}
        </button>
      </form>
    </div>
  );
}
