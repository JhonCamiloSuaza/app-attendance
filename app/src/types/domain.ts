export type InstitutionContext = "sena" | "university";
export type UnitType = "ficha" | "materia";
export type SessionStatus = "draft" | "active" | "closed" | "expired";

export type Institution = {
  id: string;
  code: string;
  name: string;
  context: InstitutionContext;
  labels: {
    role: string;
    unit: string;
    person: string;
    people: string;
  };
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    officialColorsConfirmed: boolean;
    note: string;
  };
  qr: {
    ttlMinutes: number;
  };
};

export type AcademicUnit = {
  id: string;
  institutionId: string;
  code: string;
  name: string;
  type: UnitType;
};

export type Person = {
  id: string;
  institutionId: string;
  documento: string;
  nombre: string;
  matricula: string;
};

export type AttendanceSession = {
  id: string;
  institutionId: string;
  unitId: string;
  status: SessionStatus;
  qrToken?: string;
  qrExpiresAt?: string;
  qrTtlMinutes: number;
  attendanceUrl?: string | null;
  institution?: Institution;
  unit?: AcademicUnit;
  createdAt?: string;
  updatedAt?: string;
  counts?: {
    enrolled: number;
    present: number;
    absent: number;
    rejected: number;
  };
};

export type AttendanceRecord = {
  id: string;
  sessionId: string;
  institutionId: string;
  unitId: string;
  personId: string | null;
  documento: string;
  status: "accepted" | "rejected";
  rejectReason?: string;
  message: string;
  createdAt: string;
  person?: Person | null;
};

export type BackendStatus = {
  valid: boolean;
  health: boolean;
  ready: boolean;
  message: string;
  institutions?: number;
};

export type ViewKey =
  | "config"
  | "institution"
  | "dashboard"
  | "units"
  | "people"
  | "session"
  | "results"
  | "history"
  | "risk";

export type RiskLevel = "ok" | "warning" | "critical";

export type PersonRisk = {
  person: Person;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  absenceRate: number;
  riskLevel: RiskLevel;
};

export type RiskReport = {
  unit: AcademicUnit;
  thresholds: { warning: number; critical: number };
  totalSessions: number;
  data: PersonRisk[];
};

