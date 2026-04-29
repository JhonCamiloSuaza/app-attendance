import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonNote } from "@ionic/react";
import { refreshOutline } from "ionicons/icons";
import { EmptyState } from "../components/EmptyState";
import type { AttendanceSession, Institution } from "../types/domain";

type HistoryPageProps = {
  institution: Institution | null;
  sessions: AttendanceSession[];
  onRefresh: () => void;
  onSelect: (session: AttendanceSession) => void;
};

export function HistoryPage({ institution, sessions, onRefresh, onSelect }: HistoryPageProps) {
  return (
    <section className="page-section">
      <div className="section-heading compact-row">
        <div>
          <h1>Historial</h1>
          <p>{institution?.name ?? "Sesiones"}</p>
        </div>
        <IonButton fill="clear" onClick={onRefresh}>
          <IonIcon icon={refreshOutline} slot="icon-only" />
        </IonButton>
      </div>

      {sessions.length === 0 ? (
        <EmptyState title="Sin sesiones" />
      ) : (
        <IonList inset>
          {sessions.map((session) => (
            <IonItem button key={session.id} onClick={() => onSelect(session)} detail>
              <IonLabel>
                <h2>{session.unit?.name ?? "Unidad academica"}</h2>
                <p>{session.createdAt ? new Date(String(session.createdAt)).toLocaleString() : session.id}</p>
              </IonLabel>
              <IonNote slot="end">{session.status}</IonNote>
            </IonItem>
          ))}
        </IonList>
      )}
    </section>
  );
}

