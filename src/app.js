import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import { corsMiddleware } from "./config/cors.js";

import { requestLogger } from "./middlewares/requestLogger.js";
import { initializeLocals } from "./middlewares/locals.js";

import indexRoutes from "./routes/index.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Application settings
app.locals.swVer = 1;

// Logging
app.use(requestLogger);

// Static files
app.use(
  "/static",
  express.static(path.join(__dirname, "../public"), {
    index: false,
  }),
);

// Body parsers
app.use(express.json({ limit: "10kb" }));

app.use(
  express.urlencoded({
    limit: "10kb",
    extended: true,
  }),
);

// CORS
app.use(corsMiddleware);

// Request locals
app.use(initializeLocals);

// Routes
app.use("/", indexRoutes);

export default app;
