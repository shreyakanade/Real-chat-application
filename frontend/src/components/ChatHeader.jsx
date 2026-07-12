const STATUS_LABEL = {
  idle: 'Disconnected',
  connecting: 'Connecting…',
  connected: 'Connected',
  error: 'Connection error',
};

export default function ChatHeader({ username, connectionStatus, onlineUsers }) {
  return (
    <header className="chat-header">
      <div>
        <h1>💬 Realtime Chat</h1>
        <p className="chat-subtitle">
          Signed in as <strong>{username}</strong>
        </p>
      </div>
      <div className="header-right">
        <span className={`status-pill status-${connectionStatus}`}>
          <span className="status-dot" /> {STATUS_LABEL[connectionStatus] || connectionStatus}
        </span>
        <span className="online-count" title={onlineUsers.join(', ')}>
          🟢 {onlineUsers.length} online
        </span>
      </div>
    </header>
  );
}
