import { IonButton, IonIcon, IonItem, IonLabel, IonList, IonNote } from "@ionic/react";
import { checkmarkCircleOutline, refreshOutline } from "ionicons/icons";
import { EmptyState } from "../components/EmptyState";
import type { AcademicUnit, Institution } from "../types/domain";

type UnitSelectionPageProps = {
  institution: Institution;
  units: AcademicUnit[];
  selectedUnit: AcademicUnit | null;
  onRefresh: () => void;
  onSelect: (unit: AcademicUnit) => void;
};

export function UnitSelectionPage({ institution, units, selectedUnit, onRefresh, onSelect }: UnitSelectionPageProps) {
  return (
    <section className="page-section">
      <div className="section-heading compact-row">
        <div>
          <h1>{institution.labels.unit}</h1>
          <p>{institution.labels.role}: {institution.code}</p>
        </div>
        <IonButton fill="clear" onClick={onRefresh}>
          <IonIcon icon={refreshOutline} slot="icon-only" />
        </IonButton>
      </div>

      {units.length === 0 ? (
        <EmptyState title={`Sin ${institution.labels.unit.toLowerCase()}s`} />
      ) : (
        <IonList inset>
          {units.map((unit) => (
            <IonItem button key={unit.id} onClick={() => onSelect(unit)} detail>
              <IonLabel>
                <h2>{unit.name}</h2>
                <p>Codigo: {unit.code}</p>
              </IonLabel>
              {selectedUnit?.id === unit.id ? <IonIcon icon={checkmarkCircleOutline} slot="end" /> : null}
              <IonNote slot="end">{unit.type}</IonNote>
            </IonItem>
          ))}
        </IonList>
      )}
    </section>
  );
}

