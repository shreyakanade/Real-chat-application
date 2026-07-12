const express = require('express');
const router = express.Router();
const messageModel = require('../db/messageModel');

/**
 * GET /api/messages
 * Fetch chat history. Supports optional ?limit=&offset= pagination.
 * Defaults to returning the last 50 messages, oldest first.
 */
router.get('/', (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const offset = parseInt(req.query.offset, 10) || 0;
    const messages = messageModel.getPaginatedMessages(limit, offset);
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/messages
 * Send (persist) a new message via REST. The Socket.io layer is the
 * primary real-time path (see sockets/chatSocket.js), but this REST
 * endpoint exists so messages can also be created without a socket
 * connection (e.g. from a script, tests, or a future integration),
 * per the assignment's REST API requirement.
 * Body: { username: string, text: string }
 */
router.post('/', (req, res, next) => {
  try {
    const { username, text } = req.body;

    if (!username || typeof username !== 'string' || !username.trim()) {
      return res.status(400).json({ success: false, error: 'username is required' });
    }
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ success: false, error: 'text is required' });
    }
    if (text.length > 2000) {
      return res.status(400).json({ success: false, error: 'text is too long (max 2000 chars)' });
    }

    const message = messageModel.createMessage({
      username: username.trim(),
      text: text.trim(),
    });

    // Broadcast to all connected clients so REST-sent messages also
    // show up instantly for everyone, keeping REST and socket paths consistent.
    const io = req.app.get('io');
    if (io) {
      io.emit('receive-message', message);
    }

    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
