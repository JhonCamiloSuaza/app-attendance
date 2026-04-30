import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  IonApp,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonLoading,
  IonPage,
  IonTitle,
  IonToast,
  IonToolbar
} from "@ionic/react";
import {
  arrowBackOutline,
  homeOutline,
  listOutline,
  peopleOutline,
  qrCodeOutline,
  settingsOutline,
  statsChartOutline,
  timeOutline
} from "ionicons/icons";
import { ApiClient, sanitizeBaseUrl } from "./services/api";
import { getSavedBackendUrl, saveBackendUrl } from "./services/preferences";
import type {
  AcademicUnit,
  AttendanceRecord,
  AttendanceSession,
  BackendStatus,
  Institution,
  Person,
  ViewKey
} from "./types/domain";
import { BackendConfigPage } from "./pages/BackendConfigPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HistoryPage } from "./pages/HistoryPage";
import { InstitutionPage } from "./pages/InstitutionPage";
import { PeoplePage } from "./pages/PeoplePage";
import { ResultsPage } from "./pages/ResultsPage";
import { SessionPage } from "./pages/SessionPage";
import { UnitSelectionPage } from "./pages/UnitSelectionPage";
import { RiskReportPage } from "./pages/RiskReportPage";

const emptyStatus: BackendStatus = {
  valid: false,
  health: false,
  ready: false,
  message: "Configura y valida la URL activa del backend."
};

export default function App() {
  const [view, setView] = useState<ViewKey>("config");
  const [backendUrl, setBackendUrl] = useState("");
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(emptyStatus);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [units, setUnits] = useState<AcademicUnit[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<AcademicUnit | null>(null);
  const [people, setPeople] = useState<Person[]>([]);
  const [session, setSession] = useState<AttendanceSession | null>(null);
  const [present, setPresent] = useState<AttendanceRecord[]>([]);
  const [absent, setAbsent] = useState<Person[]>([]);
  const [rejections, setRejections] = useState<AttendanceRecord[]>([]);
  const [history, setHistory] = useState<AttendanceSession[]>([]);
  const [riskReport, setRiskReport] = useState<import("./types/domain").RiskReport | null>(null);
  const [loading, setLoading] = useState("");
  const [toast, setToast] = useState("");

  const api = useMemo(() => (backendUrl ? new ApiClient(backendUrl) : null), [backendUrl]);
  const qrUrl = session && api ? api.attendanceUrl(session) : null;

  const themeStyle = institution
    ? ({
        "--ion-color-primary": institution.theme.primary,
        "--ion-color-secondary": institution.theme.secondary,
        "--app-accent": institution.theme.accent
      } as CSSProperties)
    : undefined;

  useEffect(() => {
    void (async () => {
      const saved = await getSavedBackendUrl();
      if (!saved) return;
      setBackendUrl(saved);
      await validateBackend(saved, false);
    })();
  }, []);

  async function runTask<T>(label: string, task: () => Promise<T>): Promise<T | null> {
    setLoading(label);
    try {
      return await task();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Operacion no completada.");
      return null;
    } finally {
      setLoading("");
    }
  }

  async function validateBackend(url = backendUrl, navigate = true) {
    const sanitized = sanitizeBaseUrl(url);
    if (!/^https?:\/\/.+/i.test(sanitized)) {
      setBackendStatus({
        valid: false,
        health: false,
        ready: false,
        message: "La URL debe iniciar con http:// o https://."
      });
      return;
    }

    await runTask("Validando backend", async () => {
      const candidate = new ApiClient(sanitized);
      const status = await candidate.validate();
      setBackendStatus(status);
      setBackendUrl(sanitized);

      if (!status.valid) return;

      await saveBackendUrl(sanitized);
      const data = await candidate.institutions();
      setInstitutions(data);
      if (navigate) setView("institution");
    });
  }

  async function refreshInstitutions() {
    if (!api) return;
    const data = await runTask("Cargando instituciones", () => api.institutions());
    if (data) setInstitutions(data);
  }

  async function selectInstitution(nextInstitution: Institution) {
    setInstitution(nextInstitution);
    setSelectedUnit(null);
    setPeople([]);
    setSession(null);
    setPresent([]);
    setAbsent([]);
    setRejections([]);
    setView("dashboard");
    await loadUnits(nextInstitution);
  }

  async function loadUnits(target = institution) {
    if (!api || !target) return;
    const data = await runTask("Cargando unidades", () => api.units(target.id));
    if (data) setUnits(data);
  }

  async function selectUnit(unit: AcademicUnit) {
    setSelectedUnit(unit);
    setSession(null);
    setPresent([]);
    setAbsent([]);
    setRejections([]);
    await loadPeople(unit);
    setView("dashboard");
  }

  async function loadPeople(unit = selectedUnit) {
    if (!api || !unit) return;
    const data = await runTask("Cargando listado", () => api.people(unit.id));
    if (data) setPeople(data);
  }

  async function createAttendanceSession() {
    if (!api || !institution || !selectedUnit) return;
    const data = await runTask("Creando sesion", () =>
      api.createSession({
        institutionId: institution.id,
        unitId: selectedUnit.id,
        qrTtlMinutes: institution.qr.ttlMinutes
      })
    );
    if (data) {
      setSession(data);
      setToast("Sesion creada.");
    }
  }

  async function activateAttendanceSession() {
    if (!api || !session) return;
    const data = await runTask("Activando QR", () => api.activateSession(session.id));
    if (data) {
      setSession(data);
      setToast("QR activo.");
      await refreshResults(data);
    }
  }

  async function closeAttendanceSession() {
    if (!api || !session) return;
    const data = await runTask("Cerrando sesion", () => api.closeSession(session.id));
    if (data) {
      setSession(data);
      setToast("Sesion cerrada.");
      await refreshResults(data);
    }
  }

  async function refreshSession() {
    if (!api || !session) return;
    const data = await runTask("Actualizando sesion", () => api.session(session.id));
    if (data) {
      setSession(data);
      await refreshResults(data);
    }
  }

  async function refreshResults(target = session) {
    if (!api || !target) return;
    const data = await runTask("Actualizando resultados", async () => {
      const [nextSession, nextPresent, nextAbsent, nextRejections] = await Promise.all([
        api.session(target.id),
        api.present(target.id),
        api.absent(target.id),
        api.rejections(target.id)
      ]);
      return { nextSession, nextPresent, nextAbsent, nextRejections };
    });

    if (!data) return;
    setSession(data.nextSession);
    setPresent(data.nextPresent);
    setAbsent(data.nextAbsent);
    setRejections(data.nextRejections);
  }

  async function loadHistory() {
    if (!api) return;
    const data = await runTask("Cargando historial", () =>
      api.sessions({ institutionId: institution?.id, unitId: selectedUnit?.id })
    );
    if (data) setHistory(data);
  }

  async function selectHistorySession(nextSession: AttendanceSession) {
    setSession(nextSession);
    if (nextSession.unit) {
      setSelectedUnit(nextSession.unit);
      await loadPeople(nextSession.unit);
    }
    await refreshResults(nextSession);
    setView("results");
  }

  async function loadRiskReport() {
    if (!api || !selectedUnit) return;
    const data = await runTask("Cargando reporte de riesgo", () => api.riskReport(selectedUnit.id));
    if (data) setRiskReport(data);
  }

  async function resetUnitAttendance() {
    if (!api || !selectedUnit) return;
    await runTask("Borrando registros...", () => api.resetAttendance(selectedUnit.id));
    setToast("Historial borrado.");
    setSession(null);
    setPresent([]);
    setAbsent([]);
    setRejections([]);
    setHistory([]);
  }

  function navigate(nextView: ViewKey) {
    if (nextView === "institution") {
      void refreshInstitutions();
    }
    if (nextView === "history") {
      void loadHistory();
    }
    if (nextView === "results") {
      void refreshResults();
    }
    if (nextView === "risk") {
      void loadRiskReport();
    }
    setView(nextView);
  }

  function goBack() {
    if (view === "config") return;
    if (view === "institution") {
      setView("config");
      return;
    }
    setView("dashboard");
  }

  function title() {
    if (view === "config") return "Backend";
    if (view === "institution") return "Institucion";
    if (view === "units") return institution?.labels.unit ?? "Unidad";
    if (view === "people") return institution?.labels.people ?? "Listado";
    if (view === "session") return "Sesion QR";
    if (view === "results") return "Resultados";
    if (view === "history") return "Historial";
    return institution?.labels.role ?? "Dashboard";
  }

  function renderView() {
    if (view === "config") {
      return (
        <BackendConfigPage
          backendUrl={backendUrl}
          status={backendStatus}
          onUrlChange={setBackendUrl}
          onValidate={() => void validateBackend()}
        />
      );
    }

    if (view === "institution") {
      return <InstitutionPage institutions={institutions} onSelect={(item) => void selectInstitution(item)} />;
    }

    if (!institution) {
      return <InstitutionPage institutions={institutions} onSelect={(item) => void selectInstitution(item)} />;
    }

    if (view === "units") {
      return (
        <UnitSelectionPage
          institution={institution}
          units={units}
          selectedUnit={selectedUnit}
          onRefresh={() => void loadUnits()}
          onSelect={(unit) => void selectUnit(unit)}
        />
      );
    }

    if (view === "people") {
      return (
        <PeoplePage
          institution={institution}
          unit={selectedUnit}
          people={people}
          onRefresh={() => void loadPeople()}
        />
      );
    }

    if (view === "session") {
      return (
        <SessionPage
          institution={institution}
          unit={selectedUnit}
          session={session}
          qrUrl={qrUrl}
          people={people}
          present={present}
          rejections={rejections}
          onCreate={() => void createAttendanceSession()}
          onActivate={() => void activateAttendanceSession()}
          onClose={() => void closeAttendanceSession()}
          onRefresh={() => void refreshResults()}
        />
      );
    }

    if (view === "results") {
      return (
        <ResultsPage
          institution={institution}
          session={session}
          present={present}
          absent={absent}
          rejections={rejections}
          onRefresh={() => void refreshResults()}
        />
      );
    }

    if (view === "history") {
      return (
        <HistoryPage
          institution={institution}
          sessions={history}
          onRefresh={() => void loadHistory()}
          onSelect={(item) => void selectHistorySession(item)}
        />
      );
    }

    if (view === "risk") {
      return (
        <RiskReportPage
          institution={institution}
          unit={selectedUnit}
          report={riskReport}
          onRefresh={() => void loadRiskReport()}
        />
      );
    }

    return (
      <DashboardPage
        institution={institution}
        unit={selectedUnit}
        people={people}
        session={session}
        onNavigate={(target) => navigate(target)}
        onReset={() => void resetUnitAttendance()}
      />
    );
  }

  return (
    <IonApp style={themeStyle}>
      <IonPage>
        <IonHeader translucent>
          <IonToolbar>
            <IonButtons slot="start">
              {view !== "config" ? (
                <IonButton onClick={goBack}>
                  <IonIcon icon={arrowBackOutline} slot="icon-only" />
                </IonButton>
              ) : null}
            </IonButtons>
            <IonTitle>{title()}</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setView("config")}>
                <IonIcon icon={settingsOutline} slot="icon-only" />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>

        <IonContent fullscreen className="app-content">
          {renderView()}
        </IonContent>

        {institution && view !== "config" && view !== "institution" ? (
          <IonFooter>
            <IonToolbar>
              <div className="footer-nav">
                <IonButton fill="clear" onClick={() => setView("dashboard")}>
                  <IonIcon icon={homeOutline} slot="icon-only" />
                </IonButton>
                <IonButton fill="clear" onClick={() => setView("units")}>
                  <IonIcon icon={listOutline} slot="icon-only" />
                </IonButton>
                <IonButton fill="clear" onClick={() => setView("people")} disabled={!selectedUnit}>
                  <IonIcon icon={peopleOutline} slot="icon-only" />
                </IonButton>
                <IonButton fill="clear" onClick={() => setView("session")} disabled={!selectedUnit}>
                  <IonIcon icon={qrCodeOutline} slot="icon-only" />
                </IonButton>
                <IonButton fill="clear" onClick={() => void refreshResults().then(() => setView("results"))} disabled={!session}>
                  <IonIcon icon={statsChartOutline} slot="icon-only" />
                </IonButton>
                <IonButton fill="clear" onClick={() => void loadHistory().then(() => setView("history"))}>
                  <IonIcon icon={timeOutline} slot="icon-only" />
                </IonButton>
              </div>
            </IonToolbar>
          </IonFooter>
        ) : null}

        <IonLoading isOpen={Boolean(loading)} message={loading} />
        <IonToast isOpen={Boolean(toast)} message={toast} duration={2500} onDidDismiss={() => setToast("")} />
      </IonPage>
    </IonApp>
  );
}
