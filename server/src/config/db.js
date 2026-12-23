import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    logger.info({ dbName: mongoose.connection.name }, 'MongoDB connection established');
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    // Log only safe error name/message — never dump connection strings.
    logger.error({ errName: err.name, errMessage: err.message }, 'MongoDB connection error');
  });
}

/**
 * Connects to MongoDB Atlas (or local MongoDB) safely without touching existing data.
 * Never crashes the dev server if MONGODB_URI is still a placeholder.
 */
export async function connectDatabase() {
  if (!env.mongoConfigured) {
    logger.warn(
      'MONGODB_URI is not configured yet (still empty or placeholder). Server will run in degraded mode until you paste your Atlas URI into server/.env.'
    );
    return { connected: false, reason: 'not_configured' };
  }

  attachConnectionListeners();

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: env.dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 30000,
    });
    return { connected: true, dbName: env.dbName };
  } catch (err) {
    logger.error(
      { errName: err.name, errMessage: err.message },
      'Failed to connect to MongoDB. Verify your Atlas URI, username/password, and Network Access IP allowlist.'
    );
    return { connected: false, reason: 'connection_failed' };
  }
}

/**
 * Gracefully closes the Mongoose connection on shutdown.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed cleanly');
  }
}

/**
 * Returns safe database readiness status with zero credential leakage.
 */
export function getDatabaseStatus() {
  if (!env.mongoConfigured) {
    return {
      configured: false,
      ready: false,
      state: 'not_configured',
      database: env.dbName,
    };
  }

  const readyState = mongoose.connection.readyState;
  return {
    configured: true,
    ready: readyState === 1,
    state: READY_STATE_LABELS[readyState] ?? 'unknown',
    database: readyState === 1 ? mongoose.connection.name : env.dbName,
  };
}
