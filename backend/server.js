import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import app from './src/app.js';
import config from './src/config/env.js';
import connectDB from './src/config/db.js';
import { initSocket } from './src/services/socketService.js';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: config.allowedOrigins,
    credentials: true,
  },
});

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication token missing'));
    const decoded = jwt.verify(token, config.jwtSecret);
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error('Invalid authentication token'));
  }
});

io.on('connection', (socket) => {
  socket.join(`user:${socket.userId}`);
  socket.on('disconnect', () => {});
});

initSocket(io);

const startServer = async () => {
  try {
    await connectDB();
    server.listen(config.port, () => {
      console.log(`GrowSync API running in ${config.nodeEnv} mode on port ${config.port}`);
    });
  } catch {
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default server;
