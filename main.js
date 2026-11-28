import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import morgan from "morgan";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env.local") });

const app = express();

let allowedOrigins = [
  "https://www.google.com",
  "http://localhost:3000",
  ...(process.env.CORS_WHITELIST ? process.env.CORS_WHITELIST.split(",") : []),
];

if (process.env.NODE_ENV?.trim() !== "production") {
  app.use(morgan("short"));
}

app.use(
  "/static",
  express.static(path.join(__dirname, "public"), { index: false }),
);
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ limit: "10kb", extended: true }));
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error(`CORS policy: ${origin} not allowed`));
      }
    },
    optionsSuccessStatus: true,
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Api-Key",
      "X-Requested-With",
    ],
    maxAge: 86400,
  }),
);

app.get("/", (req, res) => {
  res.send("Express server");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
