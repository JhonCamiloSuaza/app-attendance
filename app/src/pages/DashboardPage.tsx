import { IonButton, IonIcon } from "@ionic/react";
import {
  clipboardOutline,
  listOutline,
  peopleOutline,
  qrCodeOutline,
  timeOutline
} from "ionicons/icons";
import { MetricGrid } from "../components/MetricGrid";
import type { AcademicUnit, AttendanceSession, Institution, Person } from "../types/domain";

type DashboardPageProps = {
  institution: Institution;
  unit: AcademicUnit | null;
  people: Person[];
  session: AttendanceSession | null;
  onNavigate: (view: "units" | "people" | "session" | "results" | "history") => void;
};

export function DashboardPage({ institution, unit, people, session, onNavigate }: DashboardPageProps) {
  return (
    <section className="page-section">
      <div className="hero-panel">
        <div>
          <span>{institution.labels.role}</span>
          <h1>{institution.name}</h1>
          <p>{unit ? `${institution.labels.unit}: ${unit.code} - ${unit.name}` : `${institution.labels.unit} pendiente`}</p>
        </div>
        <strong style={{ color: institution.theme.primary }}>{institution.code}</strong>
      </div>

      <MetricGrid
        metrics={[
          { label: institution.labels.people, value: people.length },
          { label: "Sesion", value: session?.status ?? "sin iniciar" },
          { label: "QR min", value: institution.qr.ttlMinutes }
        ]}
      />

      <div className="action-grid">
        <IonButton expand="block" onClick={() => onNavigate("units")}>
          <IonIcon icon={listOutline} slot="start" />
          {institution.labels.unit}
        </IonButton>
        <IonButton expand="block" onClick={() => onNavigate("people")} disabled={!unit}>
          <IonIcon icon={peopleOutline} slot="start" />
          {institution.labels.people}
        </IonButton>
        <IonButton expand="block" onClick={() => onNavigate("session")} disabled={!unit}>
          <IonIcon icon={qrCodeOutline} slot="start" />
          Sesion QR
        </IonButton>
        <IonButton expand="block" onClick={() => onNavigate("results")} disabled={!session}>
          <IonIcon icon={clipboardOutline} slot="start" />
          Resultados
        </IonButton>
        <IonButton expand="block" fill="outline" onClick={() => onNavigate("history")}>
          <IonIcon icon={timeOutline} slot="start" />
          Historial
        </IonButton>
      </div>
    </section>
  );
}

