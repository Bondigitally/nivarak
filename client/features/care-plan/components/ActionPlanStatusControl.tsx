"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { statusBadgeClass } from "@/features/dashboard/data/dashboard-styles";
import {
  CARE_PLAN_ACTION_STATUSES,
  type CarePlanActionStatus,
} from "@/features/care-plan/data/care-plan-data";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<
  CarePlanActionStatus,
  { bg: string; text: string }
> = {
  "On Track": { bg: "bg-success-muted", text: "text-success" },
  "At Risk": { bg: "bg-warning-muted", text: "text-warning" },
  Done: { bg: "bg-background", text: "text-muted-foreground" },
};

export function ActionStatusBadge({
  status,
}: {
  status: CarePlanActionStatus;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span className={cn(statusBadgeClass, "shrink-0", style.bg, style.text)}>
      {status}
    </span>
  );
}

export function ActionPlanStatusControl({
  status,
  canEdit,
  onStatusChange,
}: {
  status: CarePlanActionStatus;
  canEdit: boolean;
  onStatusChange?: (status: CarePlanActionStatus) => void;
}) {
  if (!canEdit || !onStatusChange) {
    return <ActionStatusBadge status={status} />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Change status, currently ${status}`}
          className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ActionStatusBadge status={status} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(value) =>
            onStatusChange(value as CarePlanActionStatus)
          }
        >
          {CARE_PLAN_ACTION_STATUSES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
