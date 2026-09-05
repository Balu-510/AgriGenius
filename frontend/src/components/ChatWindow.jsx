import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import Loader from './Loader';

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="chat-window">
      {messages.length === 0 && !loading && (
        <p className="chat-empty">
          Ask a question about your crop, pests, or irrigation to get weather-aware,
          soil-aware farming advice.
        </p>
      )}
      {messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}
      {loading && <Loader />}
      <div ref={bottomRef} />
    </div>
  );
}
