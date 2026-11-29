import app from "./app.js";
import { Configs } from "./config/env.js";
import { initializeMongoDB, closeConnection } from "./config/db.js";

let server = null;
let isShuttingDown = false;

const startServer = async () => {
  try {
    await initializeMongoDB();

    server = app.listen(Configs.PORT, () => {
      console.log(`Server is running on http://localhost:${Configs.PORT}`);
    });

    server.on("error", handleServerError);
  } catch (error) {
    console.error("Server initialization failed:", error);
    await shutdown("INITIALIZATION_ERROR", 1);
  }
};

const handleServerError = (error) => {
  console.error("Server error:", error);

  if (error.code === "EADDRINUSE") {
    console.error(`Port ${Configs.PORT} is already in use.`);
  } else if (error.code === "EACCES") {
    console.error(`Permission denied for port ${Configs.PORT}.`);
  }

  shutdown("SERVER_ERROR", 1);
};

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`\n${signal} received. Closing server...`);

  const forceExitTimer = setTimeout(() => {
    console.error("Graceful shutdown timeout. Forcing exit...");
    process.exit(1);
  }, 10000);

  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      console.log("Server closed successfully.");
    }

    await closeConnection();

    console.log("Database connection closed.");
  } catch (error) {
    console.error("Shutdown error:", error);
    exitCode = 1;
  } finally {
    process.exit(exitCode);
  }
};

// Process handlers
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  shutdown("UNCAUGHT_EXCEPTION", 1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  shutdown("UNHANDLED_REJECTION", 1);
});

startServer();
