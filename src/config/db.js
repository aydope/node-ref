import mongoose from "mongoose";
import { Configs } from "./env.js";
import { mongoErrorHandler } from "../utils/mongoErrorHandler.js";

const MONGODB_URI = Configs.MONGO_URI || "mongodb://localhost:27017";

const MAX_RETRY_COUNT = 3;
const RETRY_DELAY = 5000;

const connectOptions = {
  autoIndex: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4,
};

let isConnected = false;
let isInitialConnection = true;
let isReconnecting = false;
let retryTimer = null;
let isShuttingDown = false;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const exitIfRequired = (message) => {
  if (Configs.MONGO_REQUIRED) {
    console.error(message);
    process.exit(1);
  }

  console.warn(message);
};

// Connect with retry
const connectWithRetry = async () => {
  for (let attempt = 1; attempt <= MAX_RETRY_COUNT; attempt++) {
    try {
      if (mongoose.connection.readyState === 1) {
        isConnected = true;
        return mongoose.connection;
      }

      console.log(`Connecting to MongoDB (${attempt}/${MAX_RETRY_COUNT})...`);

      await mongoose.connect(MONGODB_URI, connectOptions);

      isConnected = true;

      console.log(
        isInitialConnection
          ? "MongoDB connected successfully"
          : "MongoDB reconnected successfully",
      );

      isInitialConnection = false;

      return mongoose.connection;
    } catch (error) {
      isConnected = false;
      mongoErrorHandler(error);

      console.error(
        `MongoDB connection failed (${attempt}/${MAX_RETRY_COUNT}):`,
        error.message,
      );

      if (attempt < MAX_RETRY_COUNT) {
        await delay(RETRY_DELAY);
      }
    }
  }

  const message = isInitialConnection
    ? "MongoDB initial connection failed."
    : "MongoDB reconnection attempts exhausted.";

  exitIfRequired(message);

  return null;
};

// Connection events
const handleConnectionEvents = () => {
  mongoose.connection.on("connected", () => {
    isConnected = true;
  });

  mongoose.connection.on("error", (error) => {
    isConnected = false;
    mongoErrorHandler(error);
  });

  mongoose.connection.on("disconnected", () => {
    isConnected = false;

    console.warn("MongoDB connection lost.");

    if (!isInitialConnection && !isShuttingDown) {
      attemptReconnection();
    }
  });
};

// Reconnection
const attemptReconnection = async () => {
  if (
    isReconnecting ||
    isShuttingDown ||
    mongoose.connection.readyState === 1
  ) {
    return;
  }

  isReconnecting = true;

  try {
    while (!isShuttingDown && mongoose.connection.readyState !== 1) {
      console.log("MongoDB reconnecting...");

      const connection = await connectWithRetry();

      if (connection) {
        return;
      }

      if (Configs.MONGO_REQUIRED) {
        return;
      }

      console.warn(
        `MongoDB is still unavailable. Retrying in ${RETRY_DELAY / 1000} seconds...`,
      );

      await delay(RETRY_DELAY);
    }
  } finally {
    isReconnecting = false;
  }
};

// Close connection
const closeConnection = async () => {
  isShuttingDown = true;

  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }

  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();

      isConnected = false;

      console.log("MongoDB connection closed");
    }
  } catch (error) {
    console.error("Error closing MongoDB connection:", error.message);
  }
};

// Connection status
const getConnectionStatus = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return {
    isConnected: isConnected && mongoose.connection.readyState === 1,
    readyState: states[mongoose.connection.readyState],
    host: mongoose.connection.host,
    databaseName: mongoose.connection.db?.databaseName,
    required: Configs.MONGO_REQUIRED,
    reconnecting: isReconnecting,
  };
};

// Initialize MongoDB
const initializeMongoDB = async () => {
  handleConnectionEvents();

  const connection = await connectWithRetry();

  return connection || mongoose.connection;
};

export { initializeMongoDB, closeConnection, getConnectionStatus };
