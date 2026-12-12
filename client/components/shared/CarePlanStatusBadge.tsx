import {
  carePlanStatusConfig,
  patientMetricBadgeClass,
} from "@/lib/tokens/status-badges";
import { cn } from "@/lib/utils";

type CarePlanStatusBadgeProps = {
  status: string;
  className?: string;
};

export function CarePlanStatusBadge({
  status,
  className,
}: CarePlanStatusBadgeProps) {
  const config = carePlanStatusConfig(status);

  return (
    <span
      className={cn(patientMetricBadgeClass, config.className, className)}
    >
      {config.label}
    </span>
  );
}