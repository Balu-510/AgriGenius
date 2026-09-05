// Mirrors the original prototype's lib/ai.ts: tries a real LLM (Gemini)
// if GEMINI_API_KEY is configured, and transparently falls back to a
// rule-based "mock advisor" if it isn't - so the app works out of the box
// with zero config, exactly like the Next.js version.

const SYSTEM_PROMPT = `You are AgriGenius, an AI assistant for sustainable and
natural farming in India. Given a farmer's location, soil profile, current
weather, and question, respond ONLY with a JSON object with these exact keys:
weatherSummary, riskAnalysis, recommendedAction, organicAdvice, pestControl,
waterRequirement, yieldTips, governmentSchemes, confidence (0-100 number).
Keep each field to 1-2 concise sentences. Favor organic/natural farming
methods (Jeevamrutham, mulching, crop rotation, intercropping) over chemical
inputs where reasonable.`;

// --- Rule-based mock advisor (default, zero-config path) ---
const buildMockAdvice = ({ question, soil, weather }) => {
  const temp = weather?.current?.temperature ?? 28;
  const humidity = weather?.current?.humidity ?? 60;
  const rainMm = weather?.forecast?.reduce((sum, d) => sum + (d.precipitation || 0), 0) ?? 0;
  const ph = soil?.ph ?? 6.5;

  const isHot = temp > 32;
  const isHumid = humidity > 75;
  const rainySpell = rainMm > 20;
  const acidicSoil = ph < 5.5;
  const alkalineSoil = ph > 7.5;

  return {
    weatherSummary: `Current temperature is ${temp}\u00b0C with ${humidity}% humidity; ${
      rainySpell ? 'expect significant rainfall' : 'expect mostly dry conditions'
    } over the next 7 days (${rainMm.toFixed(0)}mm total).`,
    riskAnalysis: rainySpell
      ? 'Elevated risk of fungal disease and waterlogging - ensure adequate drainage.'
      : isHot
      ? 'Heat stress risk for young seedlings; monitor soil moisture closely.'
      : 'No major weather-related risks detected for the coming week.',
    recommendedAction: rainySpell
      ? 'Delay any planned sowing by 2-3 days and clear drainage channels.'
      : 'Conditions are favorable for regular field operations this week.',
    organicAdvice: acidicSoil
      ? 'Apply agricultural lime or wood ash gradually to raise soil pH, and add well-rotted compost.'
      : alkalineSoil
      ? 'Incorporate organic matter like compost or Jeevamrutham to gradually lower pH naturally.'
      : 'Maintain soil health with regular Jeevamrutham application and cover cropping.',
    pestControl: isHumid
      ? 'High humidity favors fungal and pest pressure - consider a neem oil spray as a preventive organic measure.'
      : 'Monitor for early pest signs; neem-based sprays remain the safest first response.',
    waterRequirement: isHot && !rainySpell
      ? 'Increase irrigation frequency; early morning or evening watering reduces evaporation loss.'
      : 'Standard irrigation schedule should suffice given current rainfall patterns.',
    yieldTips: 'Intercropping with legumes can improve soil nitrogen and overall plot yield.',
    governmentSchemes:
      'Consider checking eligibility for PM-KISAN income support and PMFBY crop insurance for risk coverage.',
    confidence: 62, // mock advisor intentionally reports moderate confidence
    isMockAdvisor: true,
  };
};

// --- Real LLM path (Gemini) ---
const getGeminiAdvice = async ({ question, location, soil, weather }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const prompt = `${SYSTEM_PROMPT}\n\nLocation: ${JSON.stringify(location)}\nSoil: ${JSON.stringify(
    soil
  )}\nWeather: ${JSON.stringify(weather)}\nFarmer question: ${question}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });

  if (!response.ok) throw new Error('Gemini request failed');

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(text);
  return { ...parsed, isMockAdvisor: false };
};

// Public entry point used by chatController. Automatically falls back to
// the mock advisor on missing key or any Gemini error - this is exactly
// the "Offline / mock advisor" badge behavior from the original prototype.
const getAdvice = async ({ question, location, soil, weather }) => {
  if (!process.env.GEMINI_API_KEY) {
    return buildMockAdvice({ question, soil, weather });
  }
  try {
    return await getGeminiAdvice({ question, location, soil, weather });
  } catch (err) {
    console.warn('Gemini call failed, falling back to mock advisor:', err.message);
    return buildMockAdvice({ question, soil, weather });
  }
};

module.exports = { getAdvice };
