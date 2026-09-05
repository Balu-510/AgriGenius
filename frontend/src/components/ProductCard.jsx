export default function ProductCard({ product }) {
  return (
    <div className="card">
      <div className="card-image-placeholder">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <span>🌱</span>
        )}
      </div>
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="card-category">{product.category}</p>
        <p className="card-desc">{product.description}</p>
        <div className="card-footer">
          <span className="price">
            ₹{product.price} / {product.unit}
          </span>
          <span className="qty">{product.quantityAvailable} available</span>
        </div>
        <p className="seller">Seller: {product.seller?.name || 'Unknown'}</p>
      </div>
    </div>
  );
}
