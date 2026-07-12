import { useChatSocket } from '../hooks/useChatSocket';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import TypingIndicator from './TypingIndicator';
import MessageInput from './MessageInput';

export default function ChatWindow({ username, onLogout }) {
  const {
    messages,
    onlineUsers,
    typingUsers,
    connectionStatus,
    historyError,
    sendMessage,
    setTyping,
  } = useChatSocket(username);

  const inputDisabled = connectionStatus !== 'connected';

  return (
    <div className="chat-window">
      <ChatHeader username={username} connectionStatus={connectionStatus} onlineUsers={onlineUsers} />

      <MessageList messages={messages} currentUsername={username} historyError={historyError} />

      <TypingIndicator typingUsers={typingUsers} />

      <MessageInput onSend={sendMessage} onTyping={setTyping} disabled={inputDisabled} />

      <button className="logout-link" onClick={onLogout} type="button">
        Leave chat
      </button>
    </div>
  );
}
