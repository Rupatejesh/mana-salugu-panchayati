import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { attachConnectSocket } from './modules/connect/connect.socket.js';

let server;
let io;
let shuttingDown = false;

async function startServer() {
  const dbResult = await connectDatabase();
  const app = createApp();

  server = app.listen(env.PORT, () => {
    logger.info(
      {
        port: env.PORT,
        apiBase: `http://localhost:${env.PORT}/api/v1`,
        docs: env.isProduction ? 'disabled' : `http://localhost:${env.PORT}/api-docs`,
        dbConnected: dbResult.connected,
        dbReason: dbResult.reason ?? 'connected',
      },
      'SALUGU 360° backend started'
    );
  });

  // Attach authenticated Socket.IO WebRTC signaling for Salugu Connect.
  io = attachConnectSocket(server);

  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Graceful shutdown initiated');

    const forceTimer = setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    try {
      if (io) {
        io.close();
      }
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((err) => (err ? reject(err) : resolve()));
        });
      }
      await disconnectDatabase();
      logger.info('Server stopped cleanly');
      process.exit(0);
    } catch (err) {
      logger.error({ errName: err.name, errMessage: err.message }, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    logger.error(
      { reason: reason instanceof Error ? reason.message : String(reason) },
      'Unhandled rejection'
    );
  });
  process.on('uncaughtException', (err) => {
    logger.fatal({ errName: err.name, errMessage: err.message }, 'Uncaught exception');
    shutdown('uncaughtException');
  });
}

startServer();
