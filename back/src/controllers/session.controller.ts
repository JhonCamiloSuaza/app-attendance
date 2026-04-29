import type { Request, Response } from "express";
import {
  activateSession,
  closeSession,
  createSession,
  getSession,
  listAbsent,
  listPresent,
  listRejections,
  listSessions
} from "../services/attendance.service";
import { requestBaseUrl } from "../utils/http";
import { createSessionSchema, listSessionsSchema } from "../validators/session.validators";

export async function postSession(req: Request, res: Response): Promise<void> {
  const input = createSessionSchema.parse(req.body);
  const data = await createSession(input);
  res.status(201).json({ data });
}

export async function postActivateSession(req: Request, res: Response): Promise<void> {
  const data = await activateSession(String(req.params.sessionId), requestBaseUrl(req));
  res.json({ data });
}

export async function postCloseSession(req: Request, res: Response): Promise<void> {
  const data = await closeSession(String(req.params.sessionId));
  res.json({ data });
}

export async function getSessionStatus(req: Request, res: Response): Promise<void> {
  const data = await getSession(String(req.params.sessionId), requestBaseUrl(req));
  res.json({ data });
}

export async function getSessions(req: Request, res: Response): Promise<void> {
  const filters = listSessionsSchema.parse(req.query);
  const data = await listSessions(filters);
  res.json({ data });
}

export async function getPresent(req: Request, res: Response): Promise<void> {
  const data = await listPresent(String(req.params.sessionId));
  res.json({ data });
}

export async function getAbsent(req: Request, res: Response): Promise<void> {
  const data = await listAbsent(String(req.params.sessionId));
  res.json({ data });
}

export async function getRejections(req: Request, res: Response): Promise<void> {
  const data = await listRejections(String(req.params.sessionId));
  res.json({ data });
}
