import { cn } from "@/lib/utils";
import {
  patientMetricBadgeClass,
  riskConfig,
} from "@/lib/tokens/status-badges";
import type { RiskLevel } from "@/lib/domain";

type PatientRiskBadgeProps = {
  level: RiskLevel;
  className?: string;
  /** Table / list — omit "Risk" suffix (Low, Moderate, Elevated). */
  compact?: boolean;
};

export function PatientRiskBadge({
  level,
  className,
  compact = false,
}: PatientRiskBadgeProps) {
  const risk = riskConfig(level);

  return (
    <span
      className={cn(
        patientMetricBadgeClass,
        risk.badge,
        compact && "uppercase",
        className,
      )}
    >
      {compact ? risk.shortLabel : risk.label}
    </span>
  );
}
