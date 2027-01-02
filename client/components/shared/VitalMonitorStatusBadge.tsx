import {
  patientMetricBadgeClass,
  vitalMonitorStatusConfig,
  type VitalMonitorStatus,
} from "@/lib/tokens/status-badges";
import { cn } from "@/lib/utils";

type VitalMonitorStatusBadgeProps = {
  status: VitalMonitorStatus;
  className?: string;
  compact?: boolean;
};

export function VitalMonitorStatusBadge({
  status,
  className,
  compact = true,
}: VitalMonitorStatusBadgeProps) {
  const config = vitalMonitorStatusConfig(status);

  return (
    <span
      className={cn(
        patientMetricBadgeClass,
        config.className,
        compact && "uppercase",
        className,
      )}
    >
      {config.label}
    </span>
  );
}