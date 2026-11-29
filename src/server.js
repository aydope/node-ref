import app from "./app.js";
import { Configs } from "./config/env.js";

const server = app.listen(Configs.PORT, () => {
  console.log(`Server is running on http://localhost:${Configs.PORT}`);
});

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`${signal} received. Closing server...`);

  server.close((error) => {
    if (error) {
      console.error("Error closing server:", error);
      process.exitCode = 1;
      return;
    }

    console.log("Server closed successfully.");
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
