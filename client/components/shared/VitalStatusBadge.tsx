import { PatientRiskBadge } from "@/components/shared/PatientRiskBadge";
import {
  vitalStatusToRiskLevel,
  type VitalStatus,
} from "@/lib/tokens/status-badges";

type VitalStatusBadgeProps = {
  status: VitalStatus;
  className?: string;
  compact?: boolean;
};

export function VitalStatusBadge({
  status,
  className,
  compact = true,
}: VitalStatusBadgeProps) {
  return (
    <PatientRiskBadge
      level={vitalStatusToRiskLevel(status)}
      compact={compact}
      className={className}
    />
  );
}