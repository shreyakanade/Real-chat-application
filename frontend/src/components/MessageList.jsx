import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

export default function MessageList({ messages, currentUsername, historyError }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (historyError) {
    return (
      <div className="message-list message-list-empty">
        <p className="error-text">Couldn't load chat history: {historyError}</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-list message-list-empty">
        <p>No messages yet. Say hello 👋</p>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          isOwnMessage={message.username === currentUsername}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
