import { IonIcon } from "@ionic/react";
import { alertCircleOutline } from "ionicons/icons";

type EmptyStateProps = {
  title: string;
  detail?: string;
};

export function EmptyState({ title, detail }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <IonIcon icon={alertCircleOutline} />
      <h2>{title}</h2>
      {detail ? <p>{detail}</p> : null}
    </div>
  );
}

