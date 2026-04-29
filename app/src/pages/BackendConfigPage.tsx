import {
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonText
} from "@ionic/react";
import { checkmarkCircleOutline, cloudOfflineOutline, serverOutline } from "ionicons/icons";
import type { BackendStatus } from "../types/domain";

type BackendConfigPageProps = {
  backendUrl: string;
  status: BackendStatus;
  onUrlChange: (value: string) => void;
  onValidate: () => void;
};

export function BackendConfigPage({ backendUrl, status, onUrlChange, onValidate }: BackendConfigPageProps) {
  return (
    <section className="page-section">
      <div className="section-heading">
        <h1>Configuracion del backend</h1>
        <p>URL activa del backend o tunel publico.</p>
      </div>

      <IonList inset>
        <IonItem>
          <IonIcon icon={serverOutline} slot="start" />
          <IonLabel position="stacked">URL backend</IonLabel>
          <IonInput
            value={backendUrl}
            inputMode="url"
            placeholder="https://tunel-publico.example"
            onIonInput={(event) => onUrlChange(String(event.detail.value ?? ""))}
          />
        </IonItem>
      </IonList>

      <IonButton expand="block" onClick={onValidate}>
        <IonIcon icon={checkmarkCircleOutline} slot="start" />
        Validar conexion
      </IonButton>

      <div className={`status-panel ${status.valid ? "status-ok" : "status-warn"}`}>
        <IonIcon icon={status.valid ? checkmarkCircleOutline : cloudOfflineOutline} />
        <IonText>
          <strong>{status.valid ? "Conexion lista" : "Conexion pendiente"}</strong>
          <p>{status.message}</p>
        </IonText>
      </div>
    </section>
  );
}

