import morgan from "morgan";
import { isProduction } from "../config/env.js";

export const requestLogger = !isProduction
  ? morgan("short")
  : (req, res, next) => next();
