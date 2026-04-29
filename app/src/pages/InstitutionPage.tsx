import { IonButton, IonIcon } from "@ionic/react";
import { schoolOutline } from "ionicons/icons";
import { EmptyState } from "../components/EmptyState";
import type { Institution } from "../types/domain";

type InstitutionPageProps = {
  institutions: Institution[];
  onSelect: (institution: Institution) => void;
};

export function InstitutionPage({ institutions, onSelect }: InstitutionPageProps) {
  return (
    <section className="page-section">
      <div className="section-heading">
        <h1>Seleccion de institucion</h1>
        <p>El contexto visual y operativo se define antes de tomar asistencia.</p>
      </div>

      {institutions.length === 0 ? (
        <EmptyState title="Sin instituciones" detail="Carga los seeds y valida el backend." />
      ) : (
        <div className="institution-grid">
          {institutions.map((institution) => (
            <button
              className="institution-tile"
              key={institution.id}
              style={{ borderColor: institution.theme.primary }}
              onClick={() => onSelect(institution)}
            >
              <span className="tile-mark" style={{ background: institution.theme.primary }} />
              <strong>{institution.code}</strong>
              <span>{institution.labels.role}</span>
              <small>
                {institution.labels.unit} / {institution.labels.people}
              </small>
            </button>
          ))}
        </div>
      )}

      <IonButton fill="clear" disabled>
        <IonIcon icon={schoolOutline} slot="start" />
        SENA y universidad se operan por separado
      </IonButton>
    </section>
  );
}

