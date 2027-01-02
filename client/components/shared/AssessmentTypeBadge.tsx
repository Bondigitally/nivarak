import {
  doctorAssessmentTypeConfig,
  patientMetricBadgeClass,
  type DoctorAssessmentTypeBadge,
} from "@/lib/tokens/status-badges";
import { cn } from "@/lib/utils";

type AssessmentTypeBadgeProps = {
  type: DoctorAssessmentTypeBadge;
  className?: string;
  compact?: boolean;
};

export function AssessmentTypeBadge({
  type,
  className,
  compact = true,
}: AssessmentTypeBadgeProps) {
  const config = doctorAssessmentTypeConfig(type);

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