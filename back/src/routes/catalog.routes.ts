import { Router } from "express";
import { getInstitutions, getPeople, getUnits } from "../controllers/catalog.controller";
import { asyncHandler } from "../utils/async-handler";

export const catalogRouter = Router();

catalogRouter.get("/institutions", asyncHandler(getInstitutions));
catalogRouter.get("/institutions/:institutionId/units", asyncHandler(getUnits));
catalogRouter.get("/units/:unitId/people", asyncHandler(getPeople));

