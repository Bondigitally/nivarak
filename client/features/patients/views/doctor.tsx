"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar03Icon,
  MoreVerticalIcon,
  UserAdd01Icon,
  UserIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import {
  DataTable,
  DataTableIdentity,
  TablePaginationBar,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { ChevronIcon } from "@/components/shared/ChevronIcon";
import { TableSearch } from "@/components/shared/table-search";
import { PageHeader } from "@/components/shared/PageHeader";
import { PatientAvatar } from "@/components/shared/PatientAvatar";
import { CarePlanStatusBadge } from "@/components/shared/CarePlanStatusBadge";
import { PatientRiskBadge } from "@/components/shared/PatientRiskBadge";
import { AppIcon } from "@/components/shared/AppIcon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppPageFrame } from "@/features/dashboard/components/AppPageFrame";
import { DashboardReveal } from "@/features/dashboard/components/DashboardReveal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  dashboardCardClass,
  dashboardPageShellClass,
} from "@/features/dashboard/data/dashboard-styles";
import { getDoctorPatients } from "@/features/patients/data/doctor-patients-data";
import type { DoctorPatientRow } from "@/lib/domain/doctor";
import { BADGE_ICON_SIZE, ICON_SIZE } from "@/lib/icons";
import { typo } from "@/lib/tokens/typography";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const MOBILE_PAGE_SIZES = [10, 15, 25, 50] as const;

type CarePlanFilter =
  | "all"
  | Exclude<DoctorPatientRow["carePlanStatus"], "None">;

const CARE_PLAN_FILTERS: CarePlanFilter[] = [
  "all",
  "Active",
  "Pending Review",
  "Draft",
];

function PatientMobileCard({ row }: { row: DoctorPatientRow }) {
  const router = useRouter();

  return (
    <article
      className={cn(dashboardCardClass, "box-border min-h-28 p-4")}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start gap-x-2 gap-y-2">
        <PatientAvatar
          initials={row.initials}
          riskLevel={row.riskLevel}
          size="md"
          src={row.avatarUrl}
          className="shrink-0"
        />

        <div className="flex min-w-0 flex-col gap-0">
          <Link
            href={`/patients/${row.id}`}
            className="min-w-0 truncate text-base font-semibold leading-5 text-foreground"
          >
            {row.name}
          </Link>

          <p className={cn(typo.bodyS, "-mt-px truncate text-muted-foreground")}>
            {row.code}
          </p>
        </div>

        <PatientRiskBadge
          level={row.riskLevel}
          compact
          className="self-center"
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Actions for ${row.name}`}
              className="flex size-8 shrink-0 items-center justify-center self-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <AppIcon icon={MoreVerticalIcon} size={BADGE_ICON_SIZE} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-45 rounded-md border border-border bg-card p-1 shadow-lg"
          >
            <DropdownMenuItem
              className="cursor-pointer px-3 py-2 text-muted-foreground hover:bg-background hover:text-primary"
              onClick={() => router.push(`/patients/${row.id}`)}
            >
              <AppIcon icon={ViewIcon} />
              View patient
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="col-start-1 col-end-4 flex w-full min-w-0 items-center justify-between">
          <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <AppIcon
              icon={UserIcon}
              size={BADGE_ICON_SIZE}
              className="shrink-0"
            />
            <span
              className={cn(
                typo.caption,
                "whitespace-nowrap tabular-nums",
              )}
            >
              {row.age} / {row.gender}
            </span>
          </div>
          <div className="h-3.5 w-px shrink-0 bg-divider" aria-hidden />
          <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <AppIcon
              icon={Calendar03Icon}
              size={BADGE_ICON_SIZE}
              className="shrink-0"
            />
            <span className={cn(typo.caption, "whitespace-nowrap")}>
              {row.lastVisit}
            </span>
          </div>
          <div className="h-3.5 w-px shrink-0 bg-divider" aria-hidden />
          <CarePlanStatusBadge status={row.carePlanStatus} />
        </div>
      </div>
    </article>
  );
}

export function DoctorPatientsView() {
  const patients = getDoctorPatients();
  const [query, setQuery] = useState("");
  const [carePlanFilter, setCarePlanFilter] = useState<CarePlanFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const carePlanCounts = useMemo(() => {
    const counts: Record<CarePlanFilter, number> = {
      all: patients.length,
      Active: 0,
      "Pending Review": 0,
      Draft: 0,
    };
    for (const row of patients) {
      if (row.carePlanStatus === "None") continue;
      counts[row.carePlanStatus] += 1;
    }
    return counts;
  }, [patients]);

  const carePlanTabs = useMemo(
    () =>
      CARE_PLAN_FILTERS.map((id) => {
        const label =
          id === "all"
            ? "All"
            : id === "Pending Review"
              ? "Pending"
              : id;
        return {
          id,
          label: `${label} (${carePlanCounts[id]})`,
        };
      }),
    [carePlanCounts],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return patients.filter((row) => {
      if (carePlanFilter !== "all" && row.carePlanStatus !== carePlanFilter) {
        return false;
      }
      if (!needle) return true;
      return [row.name, row.code, row.assignedNurse, row.carePlanStatus].some(
        (value) => value.toLowerCase().includes(needle),
      );
    });
  }, [carePlanFilter, patients, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize) || 1);
  const safePage = Math.min(Math.max(1, page), pageCount);

  const [prevListKey, setPrevListKey] = useState({
    query,
    carePlanFilter,
    pageSize,
  });
  if (
    prevListKey.query !== query ||
    prevListKey.carePlanFilter !== carePlanFilter ||
    prevListKey.pageSize !== pageSize
  ) {
    setPrevListKey({ query, carePlanFilter, pageSize });
    if (page !== 1) setPage(1);
  } else if (page !== safePage) {
    setPage(safePage);
  }

  const pagedMobileRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, pageSize, safePage]);

  const columns = useMemo<DataTableColumn<DoctorPatientRow>[]>(
    () => [
      {
        id: "patient",
        header: "Patient Name",
        sortValue: (row) => row.name,
        cell: (row) => (
          <Link href={`/patients/${row.id}`} className="block min-w-0">
            <DataTableIdentity
              leading={
                <PatientAvatar
                  initials={row.initials}
                  riskLevel={row.riskLevel}
                  size="sm"
                  src={row.avatarUrl}
                />
              }
              title={row.name}
              subtitle={row.code}
            />
          </Link>
        ),
      },
      {
        id: "demographics",
        header: "Age / Gender",
        className: "w-32",
        sortValue: (row) => row.age,
        sortKind: "number",
        cell: (row) => (
          <span className="whitespace-nowrap">
            {row.age} / {row.gender}
          </span>
        ),
      },
      {
        id: "risk",
        header: "Risk",
        className: "w-32",
        cellClassName: "text-foreground",
        sortValue: (row) => row.riskLevel,
        cell: (row) => (
          <PatientRiskBadge level={row.riskLevel} compact />
        ),
      },
      {
        id: "lastVisit",
        header: "Last Visit",
        className: "w-36",
        cellClassName: "whitespace-nowrap",
        sortValue: (row) => Date.parse(row.lastVisit),
        sortKind: "date",
        cell: (row) => row.lastVisit,
      },
      {
        id: "nurse",
        header: "Nurse",
        className: "w-40",
        sortValue: (row) => row.assignedNurse,
        cell: (row) => (
          <span className="truncate">{row.assignedNurse}</span>
        ),
      },
      {
        id: "chevron",
        header: <span className="sr-only">Open</span>,
        className: "w-12",
        cellClassName: "text-right",
        cell: (row) => (
          <Link
            href={`/patients/${row.id}`}
            aria-label={`Open ${row.name}`}
            className="inline-flex text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronIcon direction="right" size={BADGE_ICON_SIZE} />
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <AppPageFrame>
      <DashboardReveal className={cn(dashboardPageShellClass)}>
        <div className="mb-4 flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4">
          <PageHeader
            title="Patients"
            subtitle="Review risk, care-plan status, and assigned nursing coverage."
            titleClassName="max-lg:text-[28px] max-lg:font-semibold max-lg:leading-7"
            subtitleClassName="max-lg:text-sm max-lg:leading-5"
          />
          <SegmentedControl
            value={carePlanFilter}
            onChange={setCarePlanFilter}
            options={carePlanTabs}
            ariaLabel="Care plan status"
            layoutId="doctorPatientsCarePlanTabs"
            className="w-full min-w-0 max-lg:[&_button]:h-10 max-lg:[&_button]:min-h-10 md:w-fit md:shrink-0"
          />
        </div>

        <section className="flex flex-col gap-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-2 md:justify-between">
            <TableSearch
              value={query}
              onChange={setQuery}
              placeholder="Search patients…"
              aria-label="Search patients"
              className="h-dash-control min-h-dash-control min-w-0 flex-1 md:w-96 md:flex-none"
            />
            <Button
              type="button"
              variant="secondary"
              className="size-11 min-h-dash-control shrink-0 border border-border bg-transparent px-0 hover:bg-accent md:h-11 md:w-auto md:px-5"
              asChild
            >
              <Link href="/patients/new" aria-label="Add new patient">
                <AppIcon icon={UserAdd01Icon} size={ICON_SIZE} />
                <span className="max-md:sr-only md:inline">Add new patient</span>
              </Link>
            </Button>
          </div>

          <ul className="flex flex-col gap-3">
            {pagedMobileRows.map((row) => (
              <li key={row.id}>
                <PatientMobileCard row={row} />
              </li>
            ))}
          </ul>

          {filtered.length > 0 ? (
            <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-card py-2.5 max-lg:[&_nav_button]:size-9 max-lg:[&_nav_button]:min-h-9 max-lg:[&_nav_span]:size-9 max-lg:[&_nav_span]:min-h-9 sm:py-3">
              <TablePaginationBar
                total={filtered.length}
                page={safePage}
                pageSize={pageSize}
                pageSizes={[...MOBILE_PAGE_SIZES]}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </div>
          ) : null}
        </section>

        <div className="hidden lg:block">
          <DataTable
            rowSelection={false}
            toolbar={false}
            leading={
              <TableSearch
                value={query}
                onChange={setQuery}
                placeholder="Search patients…"
                aria-label="Search patients"
                className="min-w-0 flex-1 lg:w-96 lg:max-w-full lg:flex-none"
              />
            }
            tools={
              <Button
                type="button"
                variant="secondary"
                className="shrink-0 border border-border bg-transparent hover:bg-accent"
                asChild
              >
                <Link href="/patients/new" aria-label="Add new patient">
                  <AppIcon icon={UserAdd01Icon} size={ICON_SIZE} />
                  Add new patient
                </Link>
              </Button>
            }
            columns={columns}
            data={filtered}
            getRowId={(row) => row.id}
            defaultPageSize={15}
          />
        </div>
      </DashboardReveal>
    </AppPageFrame>
  );
}
