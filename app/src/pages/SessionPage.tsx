import { useEffect, useRef, useState } from "react";
import {
  IonButton,
  IonIcon,
  IonText
} from "@ionic/react";
import {
  checkmarkCircle,
  closeCircleOutline,
  playCircleOutline,
  qrCodeOutline,
  refreshOutline,
  closeCircle,
  personOutline,
  timeOutline
} from "ionicons/icons";
import { QRCodeSVG } from "qrcode.react";
import { EmptyState } from "../components/EmptyState";
import type { AcademicUnit, AttendanceRecord, AttendanceSession, Institution, Person } from "../types/domain";

type SessionPageProps = {
  institution: Institution;
  unit: AcademicUnit | null;
  session: AttendanceSession | null;
  qrUrl: string | null;
  people: Person[];
  present: AttendanceRecord[];
  rejections: AttendanceRecord[];
  onCreate: () => void;
  onActivate: () => void;
  onClose: () => void;
  onRefresh: () => void;
};

function useQrCountdown(session: AttendanceSession | null) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!session?.qrExpiresAt || session.status !== "active") {
      setSecondsLeft(0);
      return;
    }

    function tick() {
      const remaining = Math.max(0, Math.floor((new Date(session!.qrExpiresAt!).getTime() - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [session]);

  return secondsLeft;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function SessionPage({
  institution,
  unit,
  session,
  qrUrl,
  people,
  present,
  rejections,
  onCreate,
  onActivate,
  onClose,
  onRefresh
}: SessionPageProps) {
  const active = session?.status === "active" && Boolean(qrUrl);
  const secondsLeft = useQrCountdown(session);
  const totalSeconds = (session?.qrTtlMinutes ?? 10) * 60;
  const progressPercent = totalSeconds > 0 ? (secondsLeft / totalSeconds) * 100 : 0;
  const qrExpired = session?.status === "active" && secondsLeft === 0 && Boolean(session?.qrExpiresAt);

  const presentIds = new Set(present.map((r) => r.personId).filter(Boolean));
  const rejectedIds = new Set(rejections.map((r) => r.personId).filter(Boolean));

  // Auto-refresh every 10 seconds while active
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => onRefreshRef.current(), 2_000);
    return () => window.clearInterval(interval);
  }, [active]);

  // Last 5 events feed (present + rejections merged by time)
  const recentEvents = [...present, ...rejections]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const barColor =
    progressPercent > 50 ? "#2b8a3e" :
      progressPercent > 20 ? "#e67700" :
        "#c92a2a";

  return (
    <section className="page-section">
      {/* Header */}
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
          {/* Action buttons */}
          <div className="button-row" style={{ marginBottom: 16 }}>
            <IonButton
              expand="block"
              onClick={onCreate}
              disabled={session?.status === "active" || session?.status === "draft"}
            >
              <IonIcon icon={qrCodeOutline} slot="start" />
              Crear sesion
            </IonButton>
            <IonButton
              expand="block"
              onClick={onActivate}
              disabled={!session || session.status === "active" || session.status === "closed"}
            >
              <IonIcon icon={playCircleOutline} slot="start" />
              Activar QR
            </IonButton>
          </div>

          {/* QR Panel with countdown */}
          {active ? (
            <div className="live-session-panel">
              {/* QR + Countdown */}
              <div className="qr-live-block">
                <div className="qr-wrapper">
                  <QRCodeSVG value={qrUrl ?? ""} size={200} level="M" includeMargin />
                  {qrExpired && (
                    <div className="qr-expired-overlay">
                      <span>QR expirado</span>
                    </div>
                  )}
                </div>

                {/* Countdown bar */}
                <div className="countdown-block">
                  <div className="countdown-row">
                    <IonIcon icon={timeOutline} style={{ color: barColor, fontSize: 18 }} />
                    <span className="countdown-time" style={{ color: barColor }}>
                      {qrExpired ? "Expirado" : formatTime(secondsLeft)}
                    </span>
                  </div>
                  <div className="countdown-bar-bg">
                    <div
                      className="countdown-bar-fill"
                      style={{ width: `${progressPercent}%`, background: barColor }}
                    />
                  </div>
                  {qrExpired && (
                    <IonButton expand="block" size="small" style={{ marginTop: 8 }} onClick={onActivate}>
                      Renovar QR
                    </IonButton>
                  )}
                </div>
              </div>

              {/* Live metrics */}
              <div className="live-metrics">
                <div className="live-metric live-metric--present">
                  <strong>{present.length}</strong>
                  <span>Presentes</span>
                </div>
                <div className="live-metric live-metric--absent">
                  <strong>{Math.max((session?.counts?.enrolled ?? people.length) - present.length, 0)}</strong>
                  <span>Ausentes</span>
                </div>
                <div className="live-metric live-metric--rejected">
                  <strong>{rejections.length}</strong>
                  <span>Rechazados</span>
                </div>
              </div>

              {/* Visual Wall - Person cards */}
              {people.length > 0 && (
                <div className="attendance-wall-section">
                  <p className="wall-label">Muro de asistencia</p>
                  <div className="attendance-wall">
                    {people.map((person) => {
                      const isPresent = presentIds.has(person.id);
                      const isRejected = !isPresent && rejectedIds.has(person.id);
                      return (
                        <div
                          key={person.id}
                          className={`person-card ${isPresent ? "person-card--present" : isRejected ? "person-card--rejected" : "person-card--pending"}`}
                        >
                          <IonIcon
                            icon={isPresent ? checkmarkCircle : isRejected ? closeCircle : personOutline}
                            className="person-card-icon"
                          />
                          <span className="person-card-name">{person.nombre.split(" ")[0]}</span>
                          <span className="person-card-doc">{person.documento}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent events feed */}
              {recentEvents.length > 0 && (
                <div className="events-feed">
                  <p className="wall-label">Ultimos eventos</p>
                  {recentEvents.map((event) => {
                    const accepted = event.status === "accepted";
                    return (
                      <div key={event.id} className={`event-row ${accepted ? "event-row--ok" : "event-row--ko"}`}>
                        <IonIcon icon={accepted ? checkmarkCircle : closeCircle} className="event-icon" />
                        <div className="event-info">
                          <strong>{event.person?.nombre ?? event.documento}</strong>
                          <span>{event.message}</span>
                        </div>
                        <span className="event-time">
                          {new Date(event.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="QR inactivo" detail="Crea y activa una sesion para ver el muro en vivo." />
          )}

          {/* Close session */}
          <IonButton
            expand="block"
            color="danger"
            fill="outline"
            onClick={onClose}
            disabled={!session || session.status === "closed"}
            style={{ marginTop: 16 }}
          >
            <IonIcon icon={closeCircleOutline} slot="start" />
            Cerrar sesion
          </IonButton>

          {/* Session status info */}
          {session && !active && (
            <div className="status-panel" style={{ marginTop: 12 }}>
              <IonText>
                <strong>Estado: </strong>{session.status}
                {session.qrExpiresAt && (
                  <> — Expiro: {new Date(session.qrExpiresAt).toLocaleTimeString()}</>
                )}
              </IonText>
            </div>
          )}
        </>
      )}
    </section>
  );
}
