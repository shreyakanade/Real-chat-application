const express = require('express');
const router = express.Router();

/**
 * POST /api/auth/login
 * Dummy username-based "authentication". No password, no persistence
 * of accounts -- this simply validates the username shape and hands
 * it back to the client, which stores it locally and uses it to
 * identify itself over Socket.io. Good enough for a demo chat app;
 * NOT a real auth system (see README "Assumptions").
 * Body: { username: string }
 */
router.post('/login', (req, res) => {
  const { username } = req.body;

  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ success: false, error: 'username is required' });
  }

  const trimmed = username.trim();

  if (trimmed.length < 2 || trimmed.length > 20) {
    return res.status(400).json({ success: false, error: 'username must be 2-20 characters' });
  }

  if (!/^[a-zA-Z0-9_ ]+$/.test(trimmed)) {
    return res.status(400).json({
      success: false,
      error: 'username may only contain letters, numbers, spaces, and underscores',
    });
  }

  res.json({ success: true, data: { username: trimmed } });
});

module.exports = router;
