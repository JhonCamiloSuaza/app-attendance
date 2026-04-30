import { IonButton, IonIcon, IonText } from "@ionic/react";
import { alertCircle, checkmarkCircle, refreshOutline, warningOutline } from "ionicons/icons";
import { EmptyState } from "../components/EmptyState";
import type { AcademicUnit, Institution, PersonRisk, RiskLevel, RiskReport } from "../types/domain";

type RiskReportPageProps = {
  institution: Institution;
  unit: AcademicUnit | null;
  report: RiskReport | null;
  onRefresh: () => void;
};

const RISK_CONFIG: Record<RiskLevel, { label: string; icon: string; colorClass: string }> = {
  critical: { label: "Crítico", icon: alertCircle,   colorClass: "risk-critical" },
  warning:  { label: "Alerta",  icon: warningOutline, colorClass: "risk-warning"  },
  ok:       { label: "OK",      icon: checkmarkCircle, colorClass: "risk-ok"      }
};

function RiskBadge({ level }: { level: RiskLevel }) {
  const cfg = RISK_CONFIG[level];
  return (
    <span className={`risk-badge ${cfg.colorClass}`}>
      <IonIcon icon={cfg.icon} />
      {cfg.label}
    </span>
  );
}

function PersonRiskRow({ item }: { item: PersonRisk }) {
  const cfg = RISK_CONFIG[item.riskLevel];
  return (
    <div className={`risk-row ${cfg.colorClass}-row`}>
      <div className="risk-row-info">
        <strong>{item.person.nombre}</strong>
        <span>Doc: {item.person.documento} · Matrícula: {item.person.matricula}</span>
      </div>
      <div className="risk-row-stats">
        <div className="risk-stat">
          <strong>{item.absentCount}/{item.totalSessions}</strong>
          <span>Ausencias</span>
        </div>
        <div className="risk-stat">
          <strong>{item.absenceRate}%</strong>
          <span>Inasistencia</span>
        </div>
        <RiskBadge level={item.riskLevel} />
      </div>
    </div>
  );
}

function RiskSummaryBar({ report }: { report: RiskReport }) {
  const critical = report.data.filter((d) => d.riskLevel === "critical").length;
  const warning  = report.data.filter((d) => d.riskLevel === "warning").length;
  const ok       = report.data.filter((d) => d.riskLevel === "ok").length;

  return (
    <div className="risk-summary-bar">
      <div className="risk-summary-item risk-critical">
        <IonIcon icon={alertCircle} />
        <strong>{critical}</strong>
        <span>Críticos</span>
      </div>
      <div className="risk-summary-item risk-warning">
        <IonIcon icon={warningOutline} />
        <strong>{warning}</strong>
        <span>En alerta</span>
      </div>
      <div className="risk-summary-item risk-ok">
        <IonIcon icon={checkmarkCircle} />
        <strong>{ok}</strong>
        <span>Sin riesgo</span>
      </div>
    </div>
  );
}

export function RiskReportPage({ institution, unit, report, onRefresh }: RiskReportPageProps) {
  return (
    <section className="page-section">
      <div className="section-heading compact-row">
        <div>
          <h1>Reporte de riesgo</h1>
          <p>{unit ? `${institution.labels.unit}: ${unit.code} · ${unit.name}` : institution.labels.unit}</p>
        </div>
        <IonButton fill="clear" onClick={onRefresh} disabled={!unit}>
          <IonIcon icon={refreshOutline} slot="icon-only" />
        </IonButton>
      </div>

      {!unit ? (
        <EmptyState title={`Selecciona una ${institution.labels.unit} para ver el reporte`} />
      ) : !report ? (
        <EmptyState title="Sin datos" detail="Presiona el botón actualizar para cargar el reporte." />
      ) : (
        <>
          {/* Info thresholds */}
          <div className="risk-thresholds-note">
            <IonIcon icon={warningOutline} />
            <IonText>
              <span>Alerta desde <strong>{report.thresholds.warning}%</strong> · Crítico desde <strong>{report.thresholds.critical}%</strong> de inasistencia · <strong>{report.totalSessions}</strong> sesiones cerradas</span>
            </IonText>
          </div>

          {/* Summary counters */}
          <RiskSummaryBar report={report} />

          {/* Person list */}
          {report.data.length === 0 ? (
            <EmptyState title="Sin inscritos" detail="No hay personas inscritas en esta unidad." />
          ) : (
            <div className="risk-list">
              {report.data.map((item) => (
                <PersonRiskRow key={item.person.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
