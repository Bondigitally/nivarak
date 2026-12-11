"use client";

import { useMemo, useState } from "react";
import { AssignmentsIcon } from "@hugeicons/core-free-icons";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PatientDataTableIdentity } from "@/components/shared/PatientDataTableIdentity";
import { AppIcon } from "@/components/shared/AppIcon";
import { TableSearch } from "@/components/shared/table-search";
import { PageHeader } from "@/components/shared/PageHeader";
import { AssessmentActionsMenu } from "@/features/assessments/components/AssessmentActionsMenu";
import { StartAssessmentDialog } from "@/features/assessments/components/StartAssessmentDialog";
import { Button } from "@/components/ui/button";
import { AssessmentTypeBadge } from "@/components/shared/AssessmentTypeBadge";
import { AssessmentWorkflowStatusBadge } from "@/components/shared/AssessmentWorkflowStatusBadge";
import { AppPageFrame } from "@/features/dashboard/components/AppPageFrame";
import { DashboardReveal } from "@/features/dashboard/components/DashboardReveal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { dashboardPageShellClass } from "@/features/dashboard/data/dashboard-styles";
import { doctorAssessmentWorkflowStatusConfig } from "@/lib/tokens/status-badges";
import { getDoctorAssessments } from "@/features/patients/data/doctor-patients-data";
import type {
  DoctorAssessmentRow,
  DoctorAssessmentType,
} from "@/lib/domain/doctor";
import { ICON_SIZE } from "@/lib/icons";
import { cn } from "@/lib/utils";

type AssessmentTab = "all" | DoctorAssessmentType | "Draft";

const TABS: { id: AssessmentTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "IAS-P", label: "IAS-P" },
  { id: "CGA", label: "CGA" },
  { id: "Draft", label: "Draft" },
];

const WORKFLOW_STATUS_KEYS = new Set([
  "Signed",
  "Draft",
  "Needs review",
] as const);

function formatAssessmentScore(scoreLabel: string) {
  return scoreLabel.replace(/\s+sections$/i, "");
}

export function DoctorAssessmentsView() {
  const assessments = getDoctorAssessments();
  const [tab, setTab] = useState<AssessmentTab>("all");
  const [query, setQuery] = useState("");
  const [startAssessmentOpen, setStartAssessmentOpen] = useState(false);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return assessments.filter((row) => {
      const matchTab =
        tab === "all"
          ? true
          : tab === "Draft"
            ? row.status === "Draft"
            : row.type === tab;
      if (!matchTab) return false;
      if (!needle) return true;
      return [row.patientName, row.patientCode, row.type, row.status, row.clinician]
        .some((value) => value.toLowerCase().includes(needle));
    });
  }, [assessments, query, tab]);

  const columns = useMemo<DataTableColumn<DoctorAssessmentRow>[]>(
    () => [
      {
        id: "patient",
        header: "Patient Name",
        sortValue: (row) => row.patientName,
        cell: (row) => (
          <PatientDataTableIdentity
            patientId={row.patientId}
            title={row.patientName}
            subtitle={row.patientCode}
            href={`/patients/${row.patientId}/assessments/${row.id}`}
          />
        ),
      },
      {
        id: "type",
        header: "Type",
        className: "w-28",
        sortValue: (row) => row.type,
        filterValue: (row) => row.type,
        cell: (row) => <AssessmentTypeBadge type={row.type} />,
      },
      {
        id: "score",
        header: "Score",
        className: "w-40",
        cellClassName: "whitespace-nowrap",
        sortValue: (row) => row.scoreLabel,
        cell: (row) => formatAssessmentScore(row.scoreLabel),
      },
      {
        id: "status",
        header: "Status",
        className: "w-40",
        sortValue: (row) => row.status,
        filterValue: (row) =>
          WORKFLOW_STATUS_KEYS.has(row.status as "Signed" | "Draft" | "Needs review")
            ? doctorAssessmentWorkflowStatusConfig(row.status).label
            : row.status,
        cell: (row) => {
          if (!WORKFLOW_STATUS_KEYS.has(row.status as "Signed" | "Draft" | "Needs review")) {
            return <span className="text-sm text-muted-foreground">—</span>;
          }
          return <AssessmentWorkflowStatusBadge status={row.status} />;
        },
      },
      {
        id: "date",
        header: "Date",
        className: "w-36",
        cellClassName: "whitespace-nowrap",
        sortValue: (row) => Date.parse(row.date),
        sortKind: "date",
        cell: (row) => row.date,
      },
      {
        id: "clinician",
        header: "Clinician",
        className: "w-36",
        sortValue: (row) => row.clinician,
        cell: (row) => (
          <span className="truncate">{row.clinician}</span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        className: "w-14",
        cellClassName: "text-right",
        cell: () => <AssessmentActionsMenu />,
      },
    ],
    [],
  );

  return (
    <AppPageFrame>
      <DashboardReveal className={cn(dashboardPageShellClass)}>
        <div className="mb-4 flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <PageHeader
            title="Assessments"
            subtitle="Review IAS-P and CGA results across your patient panel."
          />
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={TABS}
            ariaLabel="Assessment type"
            layoutId="doctorAssessmentsTabs"
            className="w-full min-w-0 md:w-fit md:shrink-0"
          />
        </div>

        <DataTable
          rowSelection={false}
          toolbar={false}
          leading={
            <TableSearch
              value={query}
              onChange={setQuery}
              placeholder="Search assessments…"
              aria-label="Search assessments"
              className="min-w-0 flex-1 lg:w-96 lg:max-w-full lg:flex-none"
            />
          }
          tools={
            <Button
              type="button"
              variant="secondary"
              className="shrink-0 border border-border bg-transparent hover:bg-accent"
              onClick={() => setStartAssessmentOpen(true)}
            >
              <AppIcon icon={AssignmentsIcon} size={ICON_SIZE} />
              Take Assessment
            </Button>
          }
          columns={columns}
          data={filtered}
          getRowId={(row) => row.id}
          defaultPageSize={15}
        />
        <StartAssessmentDialog
          open={startAssessmentOpen}
          onOpenChange={setStartAssessmentOpen}
        />
      </DashboardReveal>
    </AppPageFrame>
  );
}
