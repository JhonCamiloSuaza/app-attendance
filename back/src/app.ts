import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error-handler";
import { catalogRouter } from "./routes/catalog.routes";
import { healthRouter } from "./routes/health.routes";
import { publicAttendanceRouter } from "./routes/public-attendance.routes";
import { sessionRouter } from "./routes/session.routes";
import { notFound } from "./utils/app-error";

export function createApp() {
  const app = express();

  app.set("trust proxy", true);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: env.API_CORS_ORIGIN === "*" ? true : env.API_CORS_ORIGIN }));
  app.use(express.json({ limit: "256kb" }));
  app.use(express.urlencoded({ extended: false, limit: "64kb" }));

  app.use(healthRouter);
  app.use(publicAttendanceRouter);
  app.use("/api", catalogRouter);
  app.use("/api", sessionRouter);

  app.use((_req, _res, next) => next(notFound("Ruta no encontrada", "ROUTE_NOT_FOUND")));
  app.use(errorHandler);

  return app;
}

