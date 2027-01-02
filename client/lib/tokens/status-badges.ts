import type {
  AlertSeverity,
  AppointmentStatus,
  LeadStatus,
  RiskLevel,
  StaffAvailability,
  StaffRole,
  TaskPriority,
  VisitType,
} from "@/lib/domain";
import { radius } from "@/lib/tokens/radius";
import { cn } from "@/lib/utils";

export type VitalStatus = "Normal" | "Low" | "Elevated";

/** Pill/status badge size — matches Scheduled / Completed on appointments */
export const statusBadgeClass =
  `inline-flex items-center ${radius.full} px-2.5 py-1 text-xs font-medium leading-4 [&_svg]:size-4`;

/**
 * Patient risk & care-plan status pills — 24px · 12px · 8px horizontal pad · 1px border · no icon.
 */
/** Matches `typo.badge` — 12px semibold / 16px (design metric pills). */
export const patientMetricBadgeClass = cn(
  radius.full,
  "inline-flex h-6 shrink-0 items-center border px-2 text-xs leading-4 !font-semibold",
);

const patientRiskLowClass =
  "border-transparent !bg-[#E2FAEE] !text-[#167242]";
const patientRiskMediumClass =
  "border-transparent !bg-[#FFF4D6] !text-[#9A6700]";
const patientRiskHighClass =
  "border-transparent !bg-[#FDE9E8] !text-[#C72213]";

const carePlanActiveClass =
  "border-transparent bg-[#E7F1FE] text-[#155AA0]";
const carePlanDraftClass =
  "border-transparent bg-[#F1EDFF] text-[#7047C6]";
const carePlanPendingClass =
  "border-transparent bg-[#FFF4D6] text-[#946200]";
const carePlanNoneClass =
  "border-transparent bg-[#F1F3F5] text-[#5F6875]";

export function patientRiskBadgeClasses(level: RiskLevel): string {
  switch (level) {
    case "low":
      return patientRiskLowClass;
    case "medium":
      return patientRiskMediumClass;
    case "high":
    case "critical":
      return patientRiskHighClass;
  }
}

export type CarePlanBadgeStatus =
  | "Active"
  | "Draft"
  | "Pending Review"
  | "None"
  | "Completed";

export type VitalMonitorStatus = "Critical" | "Warning" | "Normal";

export function vitalMonitorStatusConfig(status: VitalMonitorStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case "Critical":
      return {
        label: riskConfig("high").shortLabel,
        className: patientRiskHighClass,
      };
    case "Warning":
      return {
        label: riskConfig("medium").shortLabel,
        className: patientRiskMediumClass,
      };
    case "Normal":
      return {
        label: riskConfig("low").shortLabel,
        className: patientRiskLowClass,
      };
  }
}

/** Maps clinical vital band to patient risk pill tier (Low / Moderate / Elevated). */
export function vitalStatusToRiskLevel(status: VitalStatus): RiskLevel {
  switch (status) {
    case "Normal":
      return "low";
    case "Low":
      return "medium";
    case "Elevated":
      return "high";
  }
}

export type DoctorAssessmentTypeBadge = "IAS-P" | "CGA";

export function doctorAssessmentTypeConfig(type: DoctorAssessmentTypeBadge): {
  label: string;
  className: string;
} {
  switch (type) {
    case "IAS-P":
      return { label: "IAS-P", className: carePlanActiveClass };
    case "CGA":
      return { label: "CGA", className: carePlanDraftClass };
  }
}

export function doctorAssessmentWorkflowStatusConfig(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "Signed":
      return { label: "Signed", className: patientRiskLowClass };
    case "Needs review":
      return { label: "Needs Review", className: carePlanPendingClass };
    case "Draft":
      return { label: "Draft", className: carePlanNoneClass };
    case "In progress":
      return { label: "In progress", className: carePlanPendingClass };
    case "Changes requested":
      return { label: "Changes requested", className: carePlanPendingClass };
    default:
      return { label: status, className: carePlanNoneClass };
  }
}

export type AssessmentResultStatusType = "normal" | "mid" | "high";

export function assessmentResultBadgeClasses(
  statusType: AssessmentResultStatusType,
): string {
  switch (statusType) {
    case "normal":
      return patientRiskLowClass;
    case "mid":
      return patientRiskMediumClass;
    case "high":
      return patientRiskHighClass;
  }
}

export function carePlanStatusConfig(status: CarePlanBadgeStatus | string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "Active":
    case "Completed":
      return {
        label: status,
        className: carePlanActiveClass,
      };
    case "Draft":
      return {
        label: "Draft",
        className: carePlanDraftClass,
      };
    case "Pending Review":
      return {
        label: "Pending Review",
        className: carePlanPendingClass,
      };
    case "None":
      return {
        label: "None",
        className: carePlanNoneClass,
      };
    default:
      return {
        label: status,
        className: carePlanNoneClass,
      };
  }
}

export function priorityBadgeClasses(priority: TaskPriority): string {
  switch (priority) {
    case "urgent":
      return "bg-destructive-muted text-destructive";
    case "high":
      return "bg-warning-muted text-warning";
    case "normal":
      return "bg-muted text-muted-foreground";
  }
}

export function priorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case "urgent":
      return "Urgent";
    case "high":
      return "High";
    case "normal":
      return "Normal";
  }
}

export function severityConfig(severity: AlertSeverity) {
  switch (severity) {
    case "critical":
      return {
        badge: "bg-destructive-muted text-destructive",
        icon: "bg-destructive-muted text-destructive",
        dot: "bg-destructive",
        label: "Critical",
      };
    case "warning":
      return {
        badge: "bg-warning-muted text-warning",
        icon: "bg-warning-muted text-warning",
        dot: "bg-warning",
        label: "Warning",
      };
    case "info":
      return {
        badge: "bg-info-muted text-info",
        icon: "bg-info-muted text-info",
        dot: "bg-info",
        label: "Info",
      };
  }
}

export function riskConfig(level: RiskLevel) {
  switch (level) {
    case "critical":
      return {
        label: "Elevated Risk",
        shortLabel: "Elevated",
        badge: patientRiskHighClass,
        avatar: "bg-[#FDE9E8] text-[#C72213]",
      };
    case "high":
      return {
        label: "Elevated Risk",
        shortLabel: "Elevated",
        badge: patientRiskHighClass,
        avatar: "bg-[#FDE9E8] text-[#C72213]",
      };
    case "medium":
      return {
        label: "Moderate Risk",
        shortLabel: "Moderate",
        badge: patientRiskMediumClass,
        avatar: "bg-[#FFF4D6] text-[#9A6700]",
      };
    case "low":
      return {
        label: "Low Risk",
        shortLabel: "Low",
        badge: patientRiskLowClass,
        avatar: "bg-[#E2FAEE] text-[#167242]",
      };
  }
}

/**
 * Visit type badge is intentionally neutral for all types.
 * Visual differentiation (e.g. teal for teleconsult) is deferred until
 * the visit-type filter UI is built.
 */
export function visitTypeBadgeClasses(type: VisitType): string {
  switch (type) {
    case "Teleconsult":
    case "Home Visit":
    case "Clinic":
      return "bg-muted text-muted-foreground";
  }
}

export function appointmentStatusConfig(status: AppointmentStatus) {
  switch (status) {
    case "Scheduled":
      return { label: "Scheduled", class: "bg-muted text-muted-foreground" };
    case "Completed":
      return { label: "Completed", class: "bg-success-muted text-success" };
    case "Cancelled":
      return { label: "Cancelled", class: "bg-destructive-muted text-destructive" };
  }
}

export function leadStatusConfig(status: LeadStatus) {
  switch (status) {
    case "new":
      return { label: "New", class: "bg-muted text-muted-foreground" };
    case "contacted":
      return { label: "Contacted", class: "bg-warning-muted text-warning" };
    case "assessing":
      return { label: "Assessing", class: "bg-muted text-muted-foreground" };
    case "enrolled":
      return { label: "Enrolled", class: "bg-success-muted text-success" };
    case "declined":
      return { label: "Declined", class: "bg-muted text-muted-foreground" };
  }
}

export function vitalStatusConfig(status: VitalStatus) {
  switch (status) {
    case "Normal":
      return {
        badgeBg: "bg-success-muted",
        badgeText: "text-success",
        dot: "bg-success",
      };
    case "Low":
      return {
        badgeBg: "bg-warning-muted",
        badgeText: "text-warning",
        dot: "bg-warning",
      };
    case "Elevated":
      return {
        badgeBg: "bg-destructive-muted",
        badgeText: "text-destructive",
        dot: "bg-destructive",
      };
  }
}

export function staffAvailabilityConfig(availability: StaffAvailability) {
  switch (availability) {
    case "available":
      return { label: "Available", cls: "bg-success-muted text-success", dot: "bg-success" };
    case "busy":
      return { label: "Busy", cls: "bg-warning-muted text-warning", dot: "bg-warning" };
    case "off-duty":
      return { label: "Off Duty", cls: "bg-muted text-muted-foreground", dot: "bg-muted-foreground/40" };
  }
}

/**
 * Staff role color is intentionally neutral for all roles.
 * Per-role colors (e.g. blue for Doctor) are deferred until the design is finalized.
 */
export function staffRoleColor(role: StaffRole): string {
  switch (role) {
    case "Doctor":
    case "Nurse":
    case "Physiotherapist":
    case "Care Coordinator":
    case "Social Worker":
      return "bg-muted text-muted-foreground";
  }
}
