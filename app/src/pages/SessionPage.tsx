import {
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonText
} from "@ionic/react";
import { closeCircleOutline, playCircleOutline, qrCodeOutline, refreshOutline } from "ionicons/icons";
import { QRCodeSVG } from "qrcode.react";
import { EmptyState } from "../components/EmptyState";
import type { AcademicUnit, AttendanceSession, Institution } from "../types/domain";

type SessionPageProps = {
  institution: Institution;
  unit: AcademicUnit | null;
  session: AttendanceSession | null;
  qrUrl: string | null;
  onCreate: () => void;
  onActivate: () => void;
  onClose: () => void;
  onRefresh: () => void;
};

export function SessionPage({
  institution,
  unit,
  session,
  qrUrl,
  onCreate,
  onActivate,
  onClose,
  onRefresh
}: SessionPageProps) {
  const active = session?.status === "active" && Boolean(qrUrl);

  return (
    <section className="page-section">
      <div className="section-heading compact-row">
        <div>
          <h1>Sesion de asistencia</h1>
          <p>{unit ? `${institution.labels.unit}: ${unit.code}` : institution.labels.unit}</p>
        </div>
        <IonButton fill="clear" onClick={onRefresh} disabled={!session}>
          <IonIcon icon={refreshOutline} slot="icon-only" />
        </IonButton>
      </div>

      {!unit ? (
        <EmptyState title={`${institution.labels.unit} pendiente`} />
      ) : (
        <>
          <IonList inset>
            <IonItem>
              <IonLabel>Estado</IonLabel>
              <IonNote slot="end">{session?.status ?? "sin sesion"}</IonNote>
            </IonItem>
            <IonItem>
              <IonLabel>Expira</IonLabel>
              <IonNote slot="end">{session?.qrExpiresAt ? new Date(session.qrExpiresAt).toLocaleTimeString() : "pendiente"}</IonNote>
            </IonItem>
          </IonList>

          <div className="button-row">
            <IonButton onClick={onCreate} disabled={session?.status === "active"}>
              <IonIcon icon={qrCodeOutline} slot="start" />
              Crear sesion
            </IonButton>
            <IonButton onClick={onActivate} disabled={!session || session.status === "active" || session.status === "closed"}>
              <IonIcon icon={playCircleOutline} slot="start" />
              Activar QR
            </IonButton>
          </div>

          {active ? (
            <div className="qr-panel">
              <QRCodeSVG value={qrUrl ?? ""} size={232} level="M" includeMargin />
              <IonText>
                <p>{qrUrl}</p>
              </IonText>
            </div>
          ) : (
            <EmptyState title="QR inactivo" detail="Crea y activa una sesion para generar el QR temporal." />
          )}

          <IonButton expand="block" color="danger" fill="outline" onClick={onClose} disabled={!session || session.status === "closed"}>
            <IonIcon icon={closeCircleOutline} slot="start" />
            Cerrar sesion
          </IonButton>
        </>
      )}
    </section>
  );
}

