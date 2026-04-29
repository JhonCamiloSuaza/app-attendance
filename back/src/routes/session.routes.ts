import { Router } from "express";
import {
  getAbsent,
  getPresent,
  getRejections,
  getSessionStatus,
  getSessions,
  postActivateSession,
  postCloseSession,
  postSession
} from "../controllers/session.controller";
import { asyncHandler } from "../utils/async-handler";

export const sessionRouter = Router();

sessionRouter.get("/sessions", asyncHandler(getSessions));
sessionRouter.post("/sessions", asyncHandler(postSession));
sessionRouter.get("/sessions/:sessionId", asyncHandler(getSessionStatus));
sessionRouter.post("/sessions/:sessionId/activate", asyncHandler(postActivateSession));
sessionRouter.post("/sessions/:sessionId/close", asyncHandler(postCloseSession));
sessionRouter.get("/sessions/:sessionId/present", asyncHandler(getPresent));
sessionRouter.get("/sessions/:sessionId/absent", asyncHandler(getAbsent));
sessionRouter.get("/sessions/:sessionId/rejections", asyncHandler(getRejections));

