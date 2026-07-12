const express = require('express');
const cors = require('cors');

const messagesRouter = require('./routes/messages');
const authRouter = require('./routes/auth');

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ success: true, status: 'ok', time: new Date().toISOString() });
  });

  app.use('/api/messages', messagesRouter);
  app.use('/api/auth', authRouter);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
  });

  // Central error handler -- keeps API errors as clean JSON instead of
  // leaking stack traces / crashing the process.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error('[api error]', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
  });

  return app;
}

module.exports = createApp;
