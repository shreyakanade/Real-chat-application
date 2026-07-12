function formatTime(isoOrSqlTimestamp) {
  // better-sqlite3's datetime('now') yields "YYYY-MM-DD HH:MM:SS" (UTC, no 'T'/'Z').
  // Normalize it so Date can parse it correctly across browsers.
  const normalized = isoOrSqlTimestamp.includes('T')
    ? isoOrSqlTimestamp
    : isoOrSqlTimestamp.replace(' ', 'T') + 'Z';
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message, isOwnMessage }) {
  return (
    <div className={`message-row ${isOwnMessage ? 'own' : 'other'}`}>
      <div className="message-bubble">
        {!isOwnMessage && <span className="message-author">{message.username}</span>}
        <p className="message-text">{message.text}</p>
        <div className="message-meta">
          <span className="message-time">{formatTime(message.createdAt)}</span>
          {isOwnMessage && (
            <span className={`message-status status-${message.status}`}>
              {message.status === 'delivered' ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
