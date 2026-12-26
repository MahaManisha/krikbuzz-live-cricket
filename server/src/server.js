import http from 'http';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';
import { startSimulator, stopSimulator } from './simulator/matchSimulator.js';
import { initWebSocketHub, closeWebSocketHub } from './websocket/wsHub.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  initWebSocketHub(httpServer);

  await startSimulator();

  httpServer.listen(PORT, HOST, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on ${HOST}:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    stopSimulator();
    closeWebSocketHub();
    httpServer.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
