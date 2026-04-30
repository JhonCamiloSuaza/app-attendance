import { IonButton, IonIcon, useIonAlert } from "@ionic/react";
import {
  clipboardOutline,
  listOutline,
  peopleOutline,
  qrCodeOutline,
  timeOutline,
  trashOutline
} from "ionicons/icons";
import { MetricGrid } from "../components/MetricGrid";
import type { AcademicUnit, AttendanceSession, Institution, Person } from "../types/domain";

type DashboardPageProps = {
  institution: Institution;
  unit: AcademicUnit | null;
  people: Person[];
  session: AttendanceSession | null;
  onNavigate: (view: "units" | "people" | "session" | "results" | "history" | "risk") => void;
  onReset: () => void;
};

export function DashboardPage({ institution, unit, people, session, onNavigate, onReset }: DashboardPageProps) {
  const [presentAlert] = useIonAlert();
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
        <IonButton expand="block" color="warning" onClick={() => onNavigate("risk")} disabled={!unit}>
          <IonIcon icon={timeOutline} slot="start" />
          Alertas Riesgo
        </IonButton>
        <IonButton
          expand="block"
          color="danger"
          fill="outline"
          disabled={!unit}
          onClick={() => {
            presentAlert({
              header: "Limpiar Asistencia",
              message: "¿Estás seguro? Esto borrará TODO el historial y códigos QR de esta ficha/materia. Esta acción es irreversible.",
              buttons: [
                { text: "Cancelar", role: "cancel" },
                { text: "Sí, borrar todo", role: "confirm", handler: onReset }
              ]
            });
          }}
        >
          <IonIcon icon={trashOutline} slot="start" />
          Limpiar Registros
        </IonButton>
      </div>
    </section>
  );
}

