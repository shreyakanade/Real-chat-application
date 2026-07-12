const messageModel = require('../db/messageModel');

// In-memory map of currently connected users: socket.id -> username
// This is intentionally simple/in-memory (see README "Design decisions").
const onlineUsers = new Map();

function getOnlineUsernames() {
  return Array.from(new Set(onlineUsers.values()));
}

function registerChatSocket(io, socket) {
  console.log(`[socket] connected: ${socket.id}`);

  // --- User joins the chat room -------------------------------------
  socket.on('join', (username, ack) => {
    try {
      if (!username || typeof username !== 'string' || !username.trim()) {
        if (typeof ack === 'function') ack({ success: false, error: 'Invalid username' });
        return;
      }

      const cleanUsername = username.trim();
      socket.data.username = cleanUsername;
      onlineUsers.set(socket.id, cleanUsername);

      // Let everyone (including the joining client) know who's online now
      io.emit('presence-update', getOnlineUsernames());
      // Let others know this user came online (for a toast/notice, etc.)
      socket.broadcast.emit('user-online', cleanUsername);

      if (typeof ack === 'function') {
        ack({ success: true, onlineUsers: getOnlineUsernames() });
      }
    } catch (err) {
      console.error('[socket] join error:', err.message);
      if (typeof ack === 'function') ack({ success: false, error: 'Server error' });
    }
  });

  // --- New chat message ----------------------------------------------
  socket.on('send-message', (payload, ack) => {
    try {
      const username = socket.data.username;
      const text = payload && typeof payload.text === 'string' ? payload.text.trim() : '';

      if (!username) {
        if (typeof ack === 'function') ack({ success: false, error: 'Not joined to chat' });
        return;
      }
      if (!text) {
        if (typeof ack === 'function') ack({ success: false, error: 'Message text is empty' });
        return;
      }
      if (text.length > 2000) {
        if (typeof ack === 'function') ack({ success: false, error: 'Message too long' });
        return;
      }

      // Persist first so every client (including sender) gets the
      // canonical stored message (id, timestamp, status).
      const message = messageModel.createMessage({ username, text, status: 'sent' });

      // Broadcast to everyone, including sender, so all UIs stay in sync.
      io.emit('receive-message', message);

      // Mark delivered shortly after broadcast (simulated delivery ack,
      // since all connected clients receive it near-instantly).
      setImmediate(() => {
        messageModel.markAllDelivered();
        io.emit('message-delivered', { id: message.id });
      });

      if (typeof ack === 'function') ack({ success: true, data: message });
    } catch (err) {
      console.error('[socket] send-message error:', err.message);
      if (typeof ack === 'function') ack({ success: false, error: 'Server error' });
    }
  });

  // --- Typing indicator -------------------------------------------------
  socket.on('typing', (isTyping) => {
    const username = socket.data.username;
    if (!username) return;
    socket.broadcast.emit('user-typing', { username, isTyping: !!isTyping });
  });

  // --- Disconnect ------------------------------------------------------
  socket.on('disconnect', (reason) => {
    const username = socket.data.username;
    onlineUsers.delete(socket.id);

    console.log(`[socket] disconnected: ${socket.id} (${reason})`);

    if (username) {
      // Only announce "offline" if no other socket for the same user remains
      const stillOnline = getOnlineUsernames().includes(username);
      if (!stillOnline) {
        io.emit('user-offline', username);
      }
      io.emit('presence-update', getOnlineUsernames());
    }
  });

  // --- Socket-level error handling --------------------------------------
  socket.on('error', (err) => {
    console.error(`[socket] error on ${socket.id}:`, err.message);
  });
}

module.exports = { registerChatSocket, getOnlineUsernames };
