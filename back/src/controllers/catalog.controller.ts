import type { Request, Response } from "express";
import { listInstitutions, listPeopleByUnit, listUnitsByInstitution } from "../services/catalog.service";
import { getRiskReport, resetAttendance } from "../services/attendance.service";

export async function getInstitutions(_req: Request, res: Response): Promise<void> {
  const data = await listInstitutions();
  res.json({ data });
}

export async function getUnits(req: Request, res: Response): Promise<void> {
  const data = await listUnitsByInstitution(String(req.params.institutionId));
  res.json({ data });
}

export async function getPeople(req: Request, res: Response): Promise<void> {
  const result = await listPeopleByUnit(String(req.params.unitId));
  res.json(result);
}

export async function getUnitRiskReport(req: Request, res: Response): Promise<void> {
  const data = await getRiskReport(String(req.params.unitId));
  res.json(data);
}

export async function resetUnitAttendance(req: Request, res: Response): Promise<void> {
  const data = await resetAttendance(String(req.params.unitId));
  res.json(data);
}
