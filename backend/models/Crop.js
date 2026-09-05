const mongoose = require('mongoose');

// Stores each crop-recommendation request a user makes, along with
// the inputs (soil/climate) and the result, so users can see history
// on their dashboard.
const cropSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    inputs: {
      nitrogen: { type: Number, required: true },
      phosphorus: { type: Number, required: true },
      potassium: { type: Number, required: true },
      temperature: { type: Number, required: true }, // Celsius
      humidity: { type: Number, required: true }, // %
      ph: { type: Number, required: true },
      rainfall: { type: Number, required: true }, // mm
    },
    recommendedCrop: { type: String, required: true },
    confidence: { type: Number, default: 0 }, // 0-100
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', cropSchema);
