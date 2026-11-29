import cors from "cors";
import { Configs } from "./env.js";

const allowedOrigins = [
  "https://www.google.com",
  "http://localhost:3000",
  ...Configs.CORS_WHITELIST,
];

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS policy: ${origin} not allowed`));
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
});
