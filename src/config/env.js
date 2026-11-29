import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "../../");

dotenv.config({
  path: path.join(rootDir, ".env.local"),
});

export const Configs = {
  NODE_ENV: process.env.NODE_ENV?.trim() || "development",
  PORT: Number(process.env.PORT) || 3000,

  CORS_WHITELIST: process.env.CORS_WHITELIST
    ? process.env.CORS_WHITELIST.split(",").map((origin) => origin.trim())
    : [],
};

export const isProduction = Configs.NODE_ENV === "production";
