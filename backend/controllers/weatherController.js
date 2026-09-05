const asyncHandler = require('express-async-handler');

// @desc    Get current weather for a city (proxied through our backend
//          so the API key never reaches the browser)
// @route   GET /api/weather?city=Hyderabad
// @access  Private
const getWeather = asyncHandler(async (req, res) => {
  const { city } = req.query;

  if (!city) {
    res.status(400);
    throw new Error('Please provide a city query parameter');
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    res.status(500);
    throw new Error('Weather service is not configured on the server');
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&units=metric&appid=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    res.status(response.status);
    throw new Error(data.message || 'Failed to fetch weather data');
  }

  res.json({
    success: true,
    data: {
      city: data.name,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      condition: data.weather[0].main,
      description: data.weather[0].description,
      windSpeed: data.wind.speed,
    },
  });
});

module.exports = { getWeather };
