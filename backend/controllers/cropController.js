const asyncHandler = require('express-async-handler');
const Crop = require('../models/Crop');

/**
 * A lightweight rule-based recommendation engine.
 *
 * In production this would call out to a trained ML model (e.g. a
 * Flask/FastAPI microservice hosting a scikit-learn classifier trained
 * on the classic Kaggle "Crop Recommendation" dataset - N, P, K, temp,
 * humidity, pH, rainfall -> crop label). For this project we ship a
 * transparent rule-based version so the whole app runs standalone
 * without external ML dependencies, while keeping the exact same
 * input/output contract - so swapping in a real model later only
 * means replacing this function's internals.
 */
const rules = [
  { crop: 'Rice', ph: [5, 7], rainfall: [150, 300], temp: [20, 35], humidity: [70, 100] },
  { crop: 'Wheat', ph: [6, 7.5], rainfall: [40, 100], temp: [10, 25], humidity: [40, 70] },
  { crop: 'Maize', ph: [5.5, 7], rainfall: [60, 150], temp: [18, 30], humidity: [50, 80] },
  { crop: 'Cotton', ph: [5.5, 8], rainfall: [50, 100], temp: [21, 35], humidity: [40, 70] },
  { crop: 'Sugarcane', ph: [6, 7.5], rainfall: [100, 250], temp: [21, 35], humidity: [60, 90] },
  { crop: 'Chickpea', ph: [6, 8], rainfall: [30, 80], temp: [10, 25], humidity: [30, 60] },
  { crop: 'Mango', ph: [5.5, 7.5], rainfall: [75, 250], temp: [24, 35], humidity: [50, 90] },
  { crop: 'Coffee', ph: [4.5, 6.5], rainfall: [150, 250], temp: [15, 28], humidity: [60, 90] },
];

const inRange = (value, [min, max]) => value >= min && value <= max;

const scoreRule = (rule, inputs) => {
  let matches = 0;
  if (inRange(inputs.ph, rule.ph)) matches++;
  if (inRange(inputs.rainfall, rule.rainfall)) matches++;
  if (inRange(inputs.temperature, rule.temp)) matches++;
  if (inRange(inputs.humidity, rule.humidity)) matches++;
  return (matches / 4) * 100; // confidence as % of matching factors
};

const recommend = (inputs) => {
  let best = { crop: 'Millets (fallback - hardy crop)', confidence: 40 };
  for (const rule of rules) {
    const confidence = scoreRule(rule, inputs);
    if (confidence > best.confidence) {
      best = { crop: rule.crop, confidence };
    }
  }
  return best;
};

// @desc    Get a crop recommendation for given soil/climate inputs
// @route   POST /api/crops/recommend
// @access  Private
const getRecommendation = asyncHandler(async (req, res) => {
  const { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall } = req.body;

  const requiredFields = { nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall };
  for (const [key, value] of Object.entries(requiredFields)) {
    if (value === undefined || value === null || value === '') {
      res.status(400);
      throw new Error(`Missing required field: ${key}`);
    }
  }

  const inputs = {
    nitrogen: Number(nitrogen),
    phosphorus: Number(phosphorus),
    potassium: Number(potassium),
    temperature: Number(temperature),
    humidity: Number(humidity),
    ph: Number(ph),
    rainfall: Number(rainfall),
  };

  const { crop, confidence } = recommend(inputs);

  const record = await Crop.create({
    user: req.user._id,
    inputs,
    recommendedCrop: crop,
    confidence,
  });

  res.status(201).json({ success: true, data: record });
});

// @desc    Get logged-in user's recommendation history
// @route   GET /api/crops/history
// @access  Private
const getHistory = asyncHandler(async (req, res) => {
  const history = await Crop.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: history.length, data: history });
});

module.exports = { getRecommendation, getHistory };
