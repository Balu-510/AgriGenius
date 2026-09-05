const mongoose = require('mongoose');

// Each message in a conversation. `structuredAdvice` holds the parsed
// advice object when the message is an assistant reply (matches the
// original Next.js prototype's structured output: weather summary, risk
// analysis, recommended action, organic advice, pest control, water
// requirement, yield tips, government schemes, confidence score).
const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true }, // raw question or plain-text reply
    structuredAdvice: {
      weatherSummary: { type: String },
      riskAnalysis: { type: String },
      recommendedAction: { type: String },
      organicAdvice: { type: String },
      pestControl: { type: String },
      waterRequirement: { type: String },
      yieldTips: { type: String },
      governmentSchemes: { type: String },
      confidence: { type: Number }, // 0-100, drives the ConfidenceRing UI
      isMockAdvisor: { type: Boolean, default: false }, // true when no Gemini key configured
    },
  },
  { timestamps: true }
);

// A conversation groups messages under a user + a saved field (location/soil
// profile), so a farmer can revisit past advice for a specific plot of land -
// this is the "persistence" piece called out in the prototype's roadmap.
const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'New conversation' },
    location: {
      state: { type: String, default: '' },
      district: { type: String, default: '' },
      lat: { type: Number },
      lon: { type: Number },
    },
    soil: {
      type: { type: String, default: '' }, // e.g. loamy, clay, sandy
      ph: { type: Number },
      moisture: { type: String, default: '' }, // e.g. low/medium/high
    },
    messages: [messageSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
