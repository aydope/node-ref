import MongoStore from "connect-mongo";
import { Configs } from "./env.js";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: Configs.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: (7 * 24 + 3.5) * 60 * 60 * 1000,
};

export default {
  name: "session",
  secret: Configs.SESSION_SECRET || "secret",
  resave: false,
  saveUninitialized: false,
  cookie: COOKIE_OPTIONS,
  store: MongoStore.create({
    mongoUrl: Configs.MONGO_URI || "mongodb://localhost:27017",
    collectionName: "sessions",
    ttl: 7 * 24 * 60 * 60,
    autoRemove: "native",
  }),
};
