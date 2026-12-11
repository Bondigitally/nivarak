import {
  assessmentResultBadgeClasses,
  patientMetricBadgeClass,
  type AssessmentResultStatusType,
} from "@/lib/tokens/status-badges";
import { cn } from "@/lib/utils";

type AssessmentResultBadgeProps = {
  statusType: AssessmentResultStatusType;
  label: string;
  className?: string;
  compact?: boolean;
};

export function AssessmentResultBadge({
  statusType,
  label,
  className,
  compact = true,
}: AssessmentResultBadgeProps) {
  return (
    <span
      className={cn(
        patientMetricBadgeClass,
        assessmentResultBadgeClasses(statusType),
        compact && "uppercase",
        className,
      )}
    >
      {label}
    </span>
  );
}