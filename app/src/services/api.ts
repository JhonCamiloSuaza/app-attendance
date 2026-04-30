import type {
  AcademicUnit,
  AttendanceRecord,
  AttendanceSession,
  BackendStatus,
  Institution,
  Person,
  RiskReport
} from "../types/domain";

type ApiEnvelope<T> = { data: T };
type ReadyResponse = { status: string; mongo: string; institutions: number };

export class ApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = sanitizeBaseUrl(baseUrl);
  }

  async validate(): Promise<BackendStatus> {
    try {
      const health = await this.request<{ status: string }>("/health", { rawPath: true });
      const ready = await this.request<ReadyResponse>("/ready", { rawPath: true });
      return {
        valid: health.status === "ok" && ready.status === "ready",
        health: health.status === "ok",
        ready: ready.status === "ready",
        message: ready.mongo === "connected" ? "Backend y MongoDB disponibles." : "MongoDB no esta listo.",
        institutions: ready.institutions
      };
    } catch (error) {
      return {
        valid: false,
        health: false,
        ready: false,
        message: error instanceof Error ? error.message : "No fue posible validar el backend."
      };
    }
  }

  async institutions(): Promise<Institution[]> {
    return (await this.request<ApiEnvelope<Institution[]>>("/institutions")).data;
  }

  async units(institutionId: string): Promise<AcademicUnit[]> {
    return (await this.request<ApiEnvelope<AcademicUnit[]>>(`/institutions/${institutionId}/units`)).data;
  }

  async people(unitId: string): Promise<Person[]> {
    return (await this.request<{ data: Person[] }>(`/units/${unitId}/people`)).data;
  }

  async createSession(input: { institutionId: string; unitId: string; qrTtlMinutes?: number }): Promise<AttendanceSession> {
    return (
      await this.request<ApiEnvelope<AttendanceSession>>("/sessions", {
        method: "POST",
        body: input
      })
    ).data;
  }

  async activateSession(sessionId: string): Promise<AttendanceSession> {
    return (
      await this.request<ApiEnvelope<AttendanceSession>>(`/sessions/${sessionId}/activate`, {
        method: "POST"
      })
    ).data;
  }

  async closeSession(sessionId: string): Promise<AttendanceSession> {
    return (
      await this.request<ApiEnvelope<AttendanceSession>>(`/sessions/${sessionId}/close`, {
        method: "POST"
      })
    ).data;
  }

  async session(sessionId: string): Promise<AttendanceSession> {
    return (await this.request<ApiEnvelope<AttendanceSession>>(`/sessions/${sessionId}`)).data;
  }

  async present(sessionId: string): Promise<AttendanceRecord[]> {
    return (await this.request<ApiEnvelope<AttendanceRecord[]>>(`/sessions/${sessionId}/present`)).data;
  }

  async absent(sessionId: string): Promise<Person[]> {
    return (await this.request<ApiEnvelope<Person[]>>(`/sessions/${sessionId}/absent`)).data;
  }

  async rejections(sessionId: string): Promise<AttendanceRecord[]> {
    return (await this.request<ApiEnvelope<AttendanceRecord[]>>(`/sessions/${sessionId}/rejections`)).data;
  }

  async sessions(filters: { institutionId?: string; unitId?: string } = {}): Promise<AttendanceSession[]> {
    const params = new URLSearchParams();
    if (filters.institutionId) params.set("institutionId", filters.institutionId);
    if (filters.unitId) params.set("unitId", filters.unitId);
    const suffix = params.toString() ? `?${params.toString()}` : "";
    return (await this.request<ApiEnvelope<AttendanceSession[]>>(`/sessions${suffix}`)).data;
  }

  async riskReport(unitId: string): Promise<RiskReport> {
    return this.request<RiskReport>(`/units/${unitId}/risk-report`);
  }

  async resetAttendance(unitId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/units/${unitId}/attendance`, { method: "DELETE" });
  }

  attendanceUrl(session: AttendanceSession): string | null {
    if (session.attendanceUrl) return session.attendanceUrl;
    if (session.qrToken) return `${this.baseUrl}/attendance/${session.qrToken}`;
    return null;
  }

  private async request<T>(path: string, options: { method?: string; body?: unknown; rawPath?: boolean } = {}): Promise<T> {
    const url = options.rawPath ? `${this.baseUrl}${path}` : `${this.baseUrl}/api${path}`;
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        "Bypass-Tunnel-Reminder": "true",
        "User-Agent": "AppAttendance/1.0"
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const payload = (await response.json().catch(() => null)) as unknown;
    if (!response.ok) {
      throw new Error(extractError(payload) ?? `Error HTTP ${response.status}`);
    }
    return payload as T;
  }
}

export function sanitizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

function extractError(payload: unknown): string | null {
  if (!payload || typeof payload !== "object" || !("error" in payload)) return null;
  const error = (payload as { error?: { message?: string } }).error;
  return error?.message ?? null;
}

