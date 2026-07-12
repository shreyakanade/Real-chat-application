import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../api/socket';
import { fetchMessages } from '../api/chatApi';

const TYPING_TIMEOUT_MS = 2000;

/**
 * Encapsulates all real-time chat state: connection lifecycle, message
 * history (loaded via REST, then kept live via Socket.io), presence,
 * and typing indicators. Keeping this logic in one hook keeps the
 * components themselves presentational.
 */
export function useChatSocket(username) {
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('idle'); // idle | connecting | connected | error
  const [historyError, setHistoryError] = useState(null);
  const typingTimeoutRef = useRef(null);

  // Load persisted history over REST so refreshing the page still shows
  // previous messages, then switch to live socket updates.
  useEffect(() => {
    if (!username) return;
    let cancelled = false;

    setConnectionStatus('connecting');
    fetchMessages({ limit: 100 })
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch((err) => {
        if (!cancelled) setHistoryError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  // Connect / join / wire up listeners once we have a username.
  useEffect(() => {
    if (!username) return;

    socket.connect();

    function onConnect() {
      setConnectionStatus('connected');
      socket.emit('join', username, (ack) => {
        if (ack && ack.success) {
          setOnlineUsers(ack.onlineUsers || []);
        }
      });
    }

    function onDisconnect() {
      setConnectionStatus('idle');
    }

    function onConnectError() {
      setConnectionStatus('error');
    }

    function onReceiveMessage(message) {
      setMessages((prev) => {
        // Avoid duplicate entries if the same message arrives twice
        // (e.g. once via REST broadcast, once via socket ack path).
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    }

    function onMessageDelivered({ id }) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id || m.status === 'sent' ? { ...m, status: 'delivered' } : m))
      );
    }

    function onPresenceUpdate(users) {
      setOnlineUsers(users);
    }

    function onUserTyping({ username: typer, isTyping }) {
      setTypingUsers((prev) => {
        if (isTyping) {
          return prev.includes(typer) ? prev : [...prev, typer];
        }
        return prev.filter((u) => u !== typer);
      });
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('receive-message', onReceiveMessage);
    socket.on('message-delivered', onMessageDelivered);
    socket.on('presence-update', onPresenceUpdate);
    socket.on('user-typing', onUserTyping);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('receive-message', onReceiveMessage);
      socket.off('message-delivered', onMessageDelivered);
      socket.off('presence-update', onPresenceUpdate);
      socket.off('user-typing', onUserTyping);
      socket.disconnect();
    };
  }, [username]);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed) return Promise.resolve({ success: false, error: 'Empty message' });
      return new Promise((resolve) => {
        socket.emit('send-message', { text: trimmed }, (ack) => resolve(ack));
      });
    },
    []
  );

  const setTyping = useCallback((isTyping) => {
    socket.emit('typing', isTyping);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTyping) {
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', false);
      }, TYPING_TIMEOUT_MS);
    }
  }, []);

  return {
    messages,
    onlineUsers,
    typingUsers: typingUsers.filter((u) => u !== username),
    connectionStatus,
    historyError,
    sendMessage,
    setTyping,
  };
}
