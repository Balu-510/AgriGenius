const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['grain', 'vegetable', 'fruit', 'dairy', 'seeds', 'other'],
      default: 'other',
    },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // per unit
    unit: { type: String, default: 'kg' },
    quantityAvailable: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    location: { type: String, default: '' },
    isSold: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Text index enables keyword search across name/description/category
productSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
