import { Router } from "express";
import { registerAttendance, showAttendanceForm } from "../controllers/public-attendance.controller";
import { asyncHandler } from "../utils/async-handler";

export const publicAttendanceRouter = Router();

publicAttendanceRouter.get("/attendance/:token", asyncHandler(showAttendanceForm));
publicAttendanceRouter.post("/public/attendance/:token/register", asyncHandler(registerAttendance));

