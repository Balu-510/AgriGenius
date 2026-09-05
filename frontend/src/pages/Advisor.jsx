import { useState, useEffect } from 'react';
import api from '../services/api';
import ChatWindow from '../components/ChatWindow';
import LocationSoilForm from '../components/LocationSoilForm';
import WeatherRail from '../components/WeatherRail';

export default function Advisor() {
  const [messages, setMessages] = useState([]);
  const [weather, setWeather] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchConversations = async () => {
    try {
      const { data } = await api.get('/chat/conversations');
      setConversations(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const loadConversation = async (id) => {
    try {
      const { data } = await api.get(`/chat/conversations/${id}`);
      setConversationId(data.data._id);
      setMessages(data.data.messages);
    } catch (err) {
      console.error(err);
    }
  };

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setWeather(null);
  };

  const handleAsk = async ({ question, location, soil }) => {
    setError('');
    setLoading(true);
    // Optimistically show the user's question immediately
    setMessages((prev) => [...prev, { role: 'user', content: question }]);

    try {
      const { data } = await api.post('/chat', {
        question,
        location,
        soil,
        conversationId,
      });

      setConversationId(data.data.conversationId);
      setWeather(data.data.weather);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.data.advice.recommendedAction,
          structuredAdvice: data.data.advice,
        },
      ]);
      fetchConversations(); // refresh sidebar with updated title/order
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get advice');
      // roll back the optimistic user message on failure
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container advisor-page">
      <h2>AI Farming Advisor</h2>
      <p className="subtitle">
        Weather-aware, soil-aware advice for sustainable and organic farming.
      </p>

      <div className="advisor-layout">
        <aside className="conversation-sidebar">
          <button onClick={startNewConversation} className="btn-primary-sm">
            + New conversation
          </button>
          <ul>
            {conversations.map((c) => (
              <li key={c._id}>
                <button
                  onClick={() => loadConversation(c._id)}
                  className={c._id === conversationId ? 'active' : ''}
                >
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="advisor-main">
          <WeatherRail weather={weather} />
          <ChatWindow messages={messages} loading={loading} />
          {error && <p className="error-text">{error}</p>}
          <LocationSoilForm onSubmit={handleAsk} />
        </div>
      </div>
    </div>
  );
}
