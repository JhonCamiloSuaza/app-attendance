import crypto from "node:crypto";
import { Types } from "mongoose";
import { env } from "../config/env";
import { AcademicUnitModel } from "../models/academic-unit.model";
import { AttendanceRecordModel } from "../models/attendance-record.model";
import { AttendanceSessionModel } from "../models/attendance-session.model";
import { EnrollmentModel } from "../models/enrollment.model";
import { InstitutionModel } from "../models/institution.model";
import { PersonModel } from "../models/person.model";
import { businessError, notFound, validationError } from "../utils/app-error";
import {
  serializeInstitution,
  serializePerson,
  serializeRecord,
  serializeSession,
  serializeUnit,
  toId
} from "./serializers";

type SessionDocument = Awaited<ReturnType<typeof AttendanceSessionModel.findOne>>;

function ensureObjectId(id: string, field = "id"): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw validationError(`${field} invalido`);
  }
  return new Types.ObjectId(id);
}

function normalizeDocumento(documento: string): string {
  return documento.trim();
}

function qrToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

async function refreshSessionStatus(session: NonNullable<SessionDocument>) {
  if (session.status === "active" && session.qrExpiresAt && session.qrExpiresAt.getTime() <= Date.now()) {
    session.status = "expired";
    await session.save();
  }
  return session;
}

async function requireSession(sessionId: string) {
  const id = ensureObjectId(sessionId, "sessionId");
  const session = await AttendanceSessionModel.findById(id);
  if (!session) {
    throw notFound("Sesion no encontrada", "SESSION_NOT_FOUND");
  }
  return refreshSessionStatus(session);
}

async function countAccepted(sessionId: Types.ObjectId): Promise<number> {
  return AttendanceRecordModel.countDocuments({ sessionId, status: "accepted" });
}

async function countRejected(sessionId: Types.ObjectId): Promise<number> {
  return AttendanceRecordModel.countDocuments({ sessionId, status: "rejected" });
}

async function enrollmentCount(unitId: Types.ObjectId): Promise<number> {
  return EnrollmentModel.countDocuments({ unitId, active: true });
}

async function buildSessionResponse(session: NonNullable<SessionDocument>, baseUrl?: string) {
  await session.populate(["institutionId", "unitId"]);
  const sessionObject = session.toObject();
  const sessionId = new Types.ObjectId(toId(session._id));
  const unitId = new Types.ObjectId(toId(session.unitId));
  const enrolled = await enrollmentCount(unitId);
  const present = await countAccepted(sessionId);
  const rejected = await countRejected(sessionId);
  const attendanceUrl = session.qrToken && baseUrl ? `${baseUrl}/attendance/${session.qrToken}` : null;

  return {
    ...serializeSession(sessionObject),
    institution:
      typeof sessionObject.institutionId === "object"
        ? serializeInstitution(sessionObject.institutionId as never)
        : undefined,
    unit: typeof sessionObject.unitId === "object" ? serializeUnit(sessionObject.unitId as never) : undefined,
    attendanceUrl,
    counts: {
      enrolled,
      present,
      absent: Math.max(enrolled - present, 0),
      rejected
    }
  };
}

export async function createSession(input: { institutionId: string; unitId: string; qrTtlMinutes?: number }) {
  const institutionId = ensureObjectId(input.institutionId, "institutionId");
  const unitId = ensureObjectId(input.unitId, "unitId");

  const [institution, unit] = await Promise.all([
    InstitutionModel.findOne({ _id: institutionId, active: true }).lean(),
    AcademicUnitModel.findOne({ _id: unitId, institutionId, active: true }).lean()
  ]);

  if (!institution) {
    throw notFound("Institucion no encontrada", "INSTITUTION_NOT_FOUND");
  }
  if (!unit) {
    throw businessError(422, "UNIT_INSTITUTION_MISMATCH", "La ficha o materia no pertenece a la institucion seleccionada.");
  }

  const enrolled = await enrollmentCount(unitId);
  if (enrolled === 0) {
    throw businessError(422, "UNIT_EMPTY", "La ficha o materia no tiene estudiantes o aprendices inscritos.");
  }

  const session = await AttendanceSessionModel.create({
    institutionId,
    unitId,
    status: "draft",
    qrTtlMinutes: input.qrTtlMinutes ?? institution.qr?.ttlMinutes ?? env.QR_DEFAULT_TTL_MINUTES
  });

  return buildSessionResponse(session);
}

export async function activateSession(sessionId: string, baseUrl?: string) {
  const session = await requireSession(sessionId);

  if (session.status === "closed") {
    throw businessError(422, "SESSION_CLOSED", "No se puede activar una sesion cerrada.");
  }

  if (session.status !== "active") {
    const now = new Date();
    session.status = "active";
    session.qrToken = qrToken();
    session.activatedAt = now;
    session.qrExpiresAt = addMinutes(now, session.qrTtlMinutes);
    await session.save();
  }

  return buildSessionResponse(session, baseUrl);
}

export async function closeSession(sessionId: string) {
  const session = await requireSession(sessionId);
  if (session.status !== "closed") {
    session.status = "closed";
    session.closedAt = new Date();
    await session.save();
  }
  return buildSessionResponse(session);
}

export async function getSession(sessionId: string, baseUrl?: string) {
  const session = await requireSession(sessionId);
  return buildSessionResponse(session, baseUrl);
}

export async function listSessions(filters: { institutionId?: string; unitId?: string; limit?: number }) {
  const query: Record<string, unknown> = {};
  if (filters.institutionId) query.institutionId = ensureObjectId(filters.institutionId, "institutionId");
  if (filters.unitId) query.unitId = ensureObjectId(filters.unitId, "unitId");

  const sessions = await AttendanceSessionModel.find(query)
    .sort({ createdAt: -1 })
    .limit(filters.limit ?? 20)
    .populate(["institutionId", "unitId"])
    .lean();

  return Promise.all(
    sessions.map(async (session) => {
      const sessionId = session._id as Types.ObjectId;
      const unitId = new Types.ObjectId(toId(session.unitId));
      return {
        ...serializeSession(session),
        institution:
          typeof session.institutionId === "object" ? serializeInstitution(session.institutionId as never) : undefined,
        unit: typeof session.unitId === "object" ? serializeUnit(session.unitId as never) : undefined,
        counts: {
          enrolled: await enrollmentCount(unitId),
          present: await countAccepted(sessionId),
          rejected: await countRejected(sessionId)
        }
      };
    })
  );
}

export async function listPresent(sessionId: string) {
  const session = await requireSession(sessionId);
  const records = await AttendanceRecordModel.find({ sessionId: session._id, status: "accepted" })
    .sort({ createdAt: -1 })
    .populate("personId")
    .lean();

  return records.map((record) => ({
    ...serializeRecord(record),
    person: typeof record.personId === "object" && record.personId ? serializePerson(record.personId as never) : null
  }));
}

export async function listRejections(sessionId: string) {
  const session = await requireSession(sessionId);
  const records = await AttendanceRecordModel.find({ sessionId: session._id, status: "rejected" })
    .sort({ createdAt: -1 })
    .populate("personId")
    .lean();

  return records.map((record) => ({
    ...serializeRecord(record),
    person: typeof record.personId === "object" && record.personId ? serializePerson(record.personId as never) : null
  }));
}

export async function listAbsent(sessionId: string) {
  const session = await requireSession(sessionId);
  const enrollments = await EnrollmentModel.find({ unitId: session.unitId, active: true }).lean();
  const personIds = enrollments.map((enrollment) => enrollment.personId);
  const accepted = await AttendanceRecordModel.find({
    sessionId: session._id,
    status: "accepted",
    personId: { $in: personIds }
  }).lean();
  const presentIds = new Set(accepted.map((record) => toId(record.personId)));
  const absentIds = personIds.filter((personId) => !presentIds.has(toId(personId)));
  const people = await PersonModel.find({ _id: { $in: absentIds }, active: true }).sort({ nombre: 1 }).lean();
  return people.map(serializePerson);
}

export async function getAttendanceFormState(token: string) {
  const session = await AttendanceSessionModel.findOne({ qrToken: token }).populate(["institutionId", "unitId"]);
  if (!session) {
    return {
      canRegister: false,
      code: "SESSION_NOT_FOUND",
      message: "QR no encontrado o no valido.",
      session: null
    };
  }

  await refreshSessionStatus(session);
  const sessionObject = session.toObject();
  const active = session.status === "active";

  return {
    canRegister: active,
    code: active ? "SESSION_ACTIVE" : session.status === "closed" ? "SESSION_CLOSED" : "SESSION_EXPIRED",
    message: active
      ? "Ingresa tu documento para registrar asistencia."
      : session.status === "closed"
        ? "La sesion ya fue cerrada."
        : "El QR ya expiro o la sesion no esta activa.",
    session: {
      ...serializeSession(sessionObject),
      institution:
        typeof sessionObject.institutionId === "object"
          ? serializeInstitution(sessionObject.institutionId as never)
          : undefined,
      unit: typeof sessionObject.unitId === "object" ? serializeUnit(sessionObject.unitId as never) : undefined
    }
  };
}

async function createRejectedRecord(
  session: NonNullable<SessionDocument>,
  documento: string,
  rejectReason:
    | "SESSION_NOT_ACTIVE"
    | "SESSION_CLOSED"
    | "SESSION_EXPIRED"
    | "DOCUMENT_NOT_FOUND"
    | "WRONG_UNIT"
    | "DUPLICATE",
  message: string,
  personId?: Types.ObjectId
) {
  const record = await AttendanceRecordModel.create({
    sessionId: session._id,
    institutionId: session.institutionId,
    unitId: session.unitId,
    personId,
    documento,
    status: "rejected",
    rejectReason,
    message
  });

  return {
    accepted: false,
    code: rejectReason,
    message,
    record: serializeRecord(record.toObject())
  };
}

export async function registerAttendanceByToken(token: string, documentoInput: string) {
  const documento = normalizeDocumento(documentoInput);
  const session = await AttendanceSessionModel.findOne({ qrToken: token });

  if (!session) {
    throw notFound("QR no encontrado o no valido.", "SESSION_NOT_FOUND");
  }

  await refreshSessionStatus(session);

  if (session.status === "closed") {
    return createRejectedRecord(session, documento, "SESSION_CLOSED", "La sesion ya fue cerrada.");
  }

  if (session.status === "expired") {
    return createRejectedRecord(session, documento, "SESSION_EXPIRED", "El QR ya expiro.");
  }

  if (session.status !== "active") {
    return createRejectedRecord(session, documento, "SESSION_NOT_ACTIVE", "La sesion no esta activa.");
  }

  const person = await PersonModel.findOne({
    institutionId: session.institutionId,
    documento,
    active: true
  });

  if (!person) {
    return createRejectedRecord(session, documento, "DOCUMENT_NOT_FOUND", "Documento no encontrado en la institucion.");
  }

  const enrollment = await EnrollmentModel.findOne({
    institutionId: session.institutionId,
    unitId: session.unitId,
    personId: person._id,
    active: true
  });

  if (!enrollment) {
    return createRejectedRecord(
      session,
      documento,
      "WRONG_UNIT",
      "El documento existe, pero no pertenece a esta ficha o materia.",
      person._id as Types.ObjectId
    );
  }

  const existing = await AttendanceRecordModel.findOne({
    sessionId: session._id,
    personId: person._id,
    status: "accepted"
  });

  if (existing) {
    return createRejectedRecord(
      session,
      documento,
      "DUPLICATE",
      "Este documento ya registro asistencia en la sesion.",
      person._id as Types.ObjectId
    );
  }

  try {
    const record = await AttendanceRecordModel.create({
      sessionId: session._id,
      institutionId: session.institutionId,
      unitId: session.unitId,
      personId: person._id,
      documento,
      status: "accepted",
      message: "Asistencia registrada correctamente."
    });

    return {
      accepted: true,
      code: "ATTENDANCE_ACCEPTED",
      message: "Asistencia registrada correctamente.",
      person: serializePerson(person.toObject()),
      record: serializeRecord(record.toObject())
    };
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) {
      return createRejectedRecord(
        session,
        documento,
        "DUPLICATE",
        "Este documento ya registro asistencia en la sesion.",
        person._id as Types.ObjectId
      );
    }
    throw error;
  }
}
export async function getRiskReport(unitId: string) {
  const id = ensureObjectId(unitId, "unitId");

  const unit = await AcademicUnitModel.findOne({ _id: id, active: true }).lean();
  if (!unit) {
    throw notFound("Ficha o materia no encontrada", "UNIT_NOT_FOUND");
  }

  const institution = await InstitutionModel.findOne({ _id: unit.institutionId, active: true }).lean();
  const thresholds = {
    warning: (institution as { riskThresholds?: { warning?: number } })?.riskThresholds?.warning ?? 20,
    critical: (institution as { riskThresholds?: { critical?: number } })?.riskThresholds?.critical ?? 35
  };

  // Count closed sessions for this unit
  const totalSessions = await AttendanceSessionModel.countDocuments({
    unitId: id,
    status: "closed"
  });

  // Get all active enrollments for this unit
  const enrollments = await EnrollmentModel.find({ unitId: id, active: true }).lean();

  const report = await Promise.all(
    enrollments.map(async (enrollment) => {
      const personId = enrollment.personId as Types.ObjectId;
      const person = await PersonModel.findById(personId).lean();
      if (!person) return null;

      const presentCount = await AttendanceRecordModel.countDocuments({
        unitId: id,
        personId,
        status: "accepted"
      });

      const absentCount = Math.max(totalSessions - presentCount, 0);
      const absenceRate = totalSessions > 0 ? Math.round((absentCount / totalSessions) * 100) : 0;

      const riskLevel: "ok" | "warning" | "critical" =
        absenceRate >= thresholds.critical ? "critical" :
        absenceRate >= thresholds.warning ? "warning" :
        "ok";

      return {
        person: serializePerson(person),
        totalSessions,
        presentCount,
        absentCount,
        absenceRate,
        riskLevel
      };
    })
  );

  const filtered = report.filter(Boolean) as NonNullable<typeof report[number]>[];

  // Sort: critical first, then warning, then ok; within each group by absenceRate desc
  const order = { critical: 0, warning: 1, ok: 2 };
  filtered.sort((a, b) => order[a.riskLevel] - order[b.riskLevel] || b.absenceRate - a.absenceRate);

  return {
    unit: serializeUnit(unit),
    thresholds,
    totalSessions,
    data: filtered
  };
}

export async function resetAttendance(unitId: string) {
  const id = ensureObjectId(unitId, "unitId");
  await AttendanceSessionModel.deleteMany({ unitId: id });
  await AttendanceRecordModel.deleteMany({ unitId: id });
  return { message: "Registros de asistencia eliminados correctamente para la unidad." };
}
