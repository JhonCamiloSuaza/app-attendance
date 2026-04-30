import { Router } from "express";
import { getInstitutions, getPeople, getUnits, getUnitRiskReport, resetUnitAttendance } from "../controllers/catalog.controller";
import { asyncHandler } from "../utils/async-handler";

export const catalogRouter = Router();

catalogRouter.get("/institutions", asyncHandler(getInstitutions));
catalogRouter.get("/institutions/:institutionId/units", asyncHandler(getUnits));
catalogRouter.get("/units/:unitId/people", asyncHandler(getPeople));
catalogRouter.get("/units/:unitId/risk-report", asyncHandler(getUnitRiskReport));
catalogRouter.delete("/units/:unitId/attendance", asyncHandler(resetUnitAttendance));


