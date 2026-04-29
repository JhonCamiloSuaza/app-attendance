import { useEffect, useState } from "react";
import {
  IonButton,
  IonIcon,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonLabel
} from "@ionic/react";
import { refreshOutline } from "ionicons/icons";
import { EmptyState } from "../components/EmptyState";
import { MetricGrid } from "../components/MetricGrid";
import { PersonRows, RejectionRows } from "../components/PersonRows";
import type { AttendanceRecord, AttendanceSession, Institution, Person } from "../types/domain";

type ResultsPageProps = {
  institution: Institution;
  session: AttendanceSession | null;
  present: AttendanceRecord[];
  absent: Person[];
  rejections: AttendanceRecord[];
  onRefresh: () => void;
};

type Segment = "present" | "absent" | "rejections";

export function ResultsPage({ institution, session, present, absent, rejections, onRefresh }: ResultsPageProps) {
  const [segment, setSegment] = useState<Segment>("present");

  useEffect(() => {
    if (!session || session.status !== "active") return;
    const timer = window.setInterval(onRefresh, 10000);
    return () => window.clearInterval(timer);
  }, [onRefresh, session]);

  return (
    <section className="page-section">
      <div className="section-heading compact-row">
        <div>
          <h1>Resultados</h1>
          <p>{institution.labels.role}</p>
        </div>
        <IonButton fill="clear" onClick={onRefresh} disabled={!session}>
          <IonIcon icon={refreshOutline} slot="icon-only" />
        </IonButton>
      </div>

      {!session ? (
        <EmptyState title="Sesion pendiente" />
      ) : (
        <>
          <MetricGrid
            metrics={[
              { label: "Presentes", value: present.length },
              { label: "Ausentes", value: absent.length },
              { label: "Rechazados", value: rejections.length }
            ]}
          />

          <IonSegment value={segment} onIonChange={(event) => setSegment(String(event.detail.value) as Segment)}>
            <IonSegmentButton value="present">
              <IonLabel>Presentes</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="absent">
              <IonLabel>Ausentes</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="rejections">
              <IonLabel>Rechazos</IonLabel>
            </IonSegmentButton>
          </IonSegment>

          {segment === "present" ? (
            present.length === 0 ? (
              <EmptyState title="Sin presentes" />
            ) : (
              <IonList inset>
                <PersonRows people={present.map((record) => record.person).filter(Boolean) as Person[]} />
              </IonList>
            )
          ) : null}

          {segment === "absent" ? (
            absent.length === 0 ? (
              <EmptyState title="Sin ausentes" />
            ) : (
              <IonList inset>
                <PersonRows people={absent} />
              </IonList>
            )
          ) : null}

          {segment === "rejections" ? (
            rejections.length === 0 ? (
              <EmptyState title="Sin rechazos" />
            ) : (
              <IonList inset>
                <RejectionRows records={rejections} />
              </IonList>
            )
          ) : null}
        </>
      )}
    </section>
  );
}

