import morgan from "morgan";
import { Configs, isProduction } from "../config/env.js";

export const requestLogger = !isProduction
  ? morgan("short")
  : Configs?.USE_MORGAN_IN_PROD
    ? morgan("combined")
    : (req, res, next) => next();
