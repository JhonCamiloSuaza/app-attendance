import { IonItem, IonLabel, IonNote } from "@ionic/react";
import type { AttendanceRecord, Person } from "../types/domain";

type PersonRowsProps = {
  people: Person[];
};

export function PersonRows({ people }: PersonRowsProps) {
  return (
    <>
      {people.map((person) => (
        <IonItem key={person.id} lines="full">
          <IonLabel>
            <h2>{person.nombre}</h2>
            <p>Documento: {person.documento}</p>
          </IonLabel>
          <IonNote slot="end">{person.matricula}</IonNote>
        </IonItem>
      ))}
    </>
  );
}

type RejectionRowsProps = {
  records: AttendanceRecord[];
};

export function RejectionRows({ records }: RejectionRowsProps) {
  return (
    <>
      {records.map((record) => (
        <IonItem key={record.id} lines="full">
          <IonLabel>
            <h2>{record.person?.nombre ?? record.documento}</h2>
            <p>{record.message}</p>
          </IonLabel>
          <IonNote slot="end">{record.rejectReason ?? "REJECTED"}</IonNote>
        </IonItem>
      ))}
    </>
  );
}

