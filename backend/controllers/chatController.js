const asyncHandler = require('express-async-handler');
const Conversation = require('../models/Conversation');
const { getWeatherByCoords } = require('../utils/weatherService');
const { getAdvice } = require('../utils/aiAdvisorService');

// @desc    Ask the AI advisor a question (creates a new conversation, or
//          continues an existing one if conversationId is provided)
// @route   POST /api/chat
// @access  Private
const askAdvisor = asyncHandler(async (req, res) => {
  const { question, conversationId, location, soil } = req.body;

  if (!question) {
    res.status(400);
    throw new Error('Please provide a question');
  }
  if (!location?.lat || !location?.lon) {
    res.status(400);
    throw new Error('Location (lat/lon) is required for weather-aware advice');
  }

  // 1. Fetch live weather for the farmer's coordinates (Open-Meteo, no API key)
  const weather = await getWeatherByCoords(location.lat, location.lon);

  // 2. Get structured advice (Gemini if configured, otherwise rule-based mock)
  const advice = await getAdvice({ question, location, soil, weather });

  // 3. Persist the exchange - either append to an existing conversation
  //    (so a farmer can keep asking about the same field) or start a new one
  let conversation;
  if (conversationId) {
    conversation = await Conversation.findOne({ _id: conversationId, user: req.user._id });
    if (!conversation) {
      res.status(404);
      throw new Error('Conversation not found');
    }
  } else {
    conversation = new Conversation({
      user: req.user._id,
      title: question.slice(0, 60),
      location,
      soil,
      messages: [],
    });
  }

  conversation.messages.push({ role: 'user', content: question });
  conversation.messages.push({
    role: 'assistant',
    content: advice.recommendedAction, // short plain-text summary for previews
    structuredAdvice: advice,
  });

  await conversation.save();

  res.status(200).json({
    success: true,
    data: {
      conversationId: conversation._id,
      weather,
      advice,
    },
  });
});

// @desc    Get all of the logged-in user's conversations (list view)
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ user: req.user._id })
    .select('title location createdAt updatedAt')
    .sort({ updatedAt: -1 });

  res.json({ success: true, count: conversations.length, data: conversations });
});

// @desc    Get a single conversation with full message history
// @route   GET /api/chat/conversations/:id
// @access  Private
const getConversationById = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  res.json({ success: true, data: conversation });
});

module.exports = { askAdvisor, getConversations, getConversationById };
