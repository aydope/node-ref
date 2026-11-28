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

let allowedOrigins = ["https://www.google.com"];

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
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        return cb(null, true);
      }

      cb(new Error("Origin not allowed by CORS!"));
    },
    optionsSuccessStatus: true,
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("Express server");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
