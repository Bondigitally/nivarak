import {
  doctorAssessmentWorkflowStatusConfig,
  patientMetricBadgeClass,
} from "@/lib/tokens/status-badges";
import { cn } from "@/lib/utils";

type AssessmentWorkflowStatusBadgeProps = {
  status: string;
  className?: string;
  /** Table / list — uppercase label (matches patient risk pills). */
  compact?: boolean;
};

export function AssessmentWorkflowStatusBadge({
  status,
  className,
  compact = true,
}: AssessmentWorkflowStatusBadgeProps) {
  const config = doctorAssessmentWorkflowStatusConfig(status);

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