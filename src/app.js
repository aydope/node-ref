import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import expressLayouts from "express-ejs-layouts";
import Session from "express-session";
import compression from "compression";
import methodOverride from "method-override";

import { corsMiddleware } from "./config/cors.js";

import { requestLogger } from "./middlewares/requestLogger.js";
import { initializeLocals } from "./middlewares/locals.js";
import notFoundHandler from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import sessionConfigs from "./config/session.js";

import indexRoutes from "./routes/index.routes.js";
import userRoutes from "./routes/user.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));

// EJS Layouts
app.use(expressLayouts);
app.set("layout", "layouts/main");

// Application settings
app.locals.swVer = 1;

// Compression
app.use(compression());

// Method Override (for Forms)
app.use(methodOverride("_method"));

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

// Session
const sessionMiddleware = Session(sessionConfigs);
app.use(sessionMiddleware);

// Optional: Access to session store
app.set("sessionStore", sessionMiddleware.store);

// CORS
app.use(corsMiddleware);

// Request locals
app.use(initializeLocals);

// Routes
app.use("/", indexRoutes);
app.use("/users", userRoutes);

// 404 Handler (Must be after all routes)
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

export default app;
