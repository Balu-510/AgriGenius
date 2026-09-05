// Horizontal strip showing current conditions plus a 7-day forecast, fed
// by the Open-Meteo response shape returned from /api/chat (embedded in
// the advisor response) or a standalone /api/weather call.
export default function WeatherRail({ weather }) {
  if (!weather) return null;

  const { current, forecast } = weather;

  return (
    <div className="weather-rail">
      <div className="weather-current">
        <span className="temp">{Math.round(current.temperature)}°C</span>
        <span>Humidity {current.humidity}%</span>
        <span>Wind {current.windSpeed} km/h</span>
      </div>
      <div className="weather-forecast">
        {forecast?.slice(0, 7).map((day) => (
          <div key={day.date} className="forecast-day">
            <span className="forecast-date">
              {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
            </span>
            <span className="forecast-temp">
              {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
            </span>
            <span className="forecast-rain">{day.precipitation}mm</span>
          </div>
        ))}
      </div>
    </div>
  );
}
