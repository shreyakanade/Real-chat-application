require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const createApp = require('./app');
const { registerChatSocket } = require('./sockets/chatSocket');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

// Make io accessible from REST routes (e.g. to broadcast messages
// created via the POST /api/messages endpoint).
app.set('io', io);

io.on('connection', (socket) => registerChatSocket(io, socket));

server.listen(PORT, () => {
  console.log(`✅ Chat backend listening on http://localhost:${PORT}`);
  console.log(`   Socket.io ready, CORS origin: ${CLIENT_ORIGIN}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.close(() => process.exit(0));
});
