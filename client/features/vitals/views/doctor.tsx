"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight01Icon,
  ArrowUpRight01Icon,
  FilterIcon,
} from "@hugeicons/core-free-icons";
import {
  DataTable,
  TablePaginationBar,
  type DataTableColumn,
  type DataTableFilterGroup,
} from "@/components/shared/data-table";
import { PatientDataTableIdentity } from "@/components/shared/PatientDataTableIdentity";
import { AppIcon } from "@/components/shared/AppIcon";
import { ChevronIcon } from "@/components/shared/ChevronIcon";
import { VitalMonitorStatusBadge } from "@/components/shared/VitalMonitorStatusBadge";
import { TableSearch } from "@/components/shared/table-search";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppPageFrame } from "@/features/dashboard/components/AppPageFrame";
import { DashboardReveal } from "@/features/dashboard/components/DashboardReveal";
import {
  dashboardCardClass,
  dashboardPageShellClass,
} from "@/features/dashboard/data/dashboard-styles";
import { getDoctorVitalsMonitor } from "@/features/patients/data/doctor-patients-data";
import type { DoctorVitalMonitorRow } from "@/lib/domain/doctor";
import { BADGE_ICON_SIZE } from "@/lib/icons";
import { vitalMonitorStatusConfig } from "@/lib/tokens/status-badges";
import { typo } from "@/lib/tokens/typography";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 15, 25, 50] as const;

const STATUS_FILTER_OPTIONS = [
  { value: "Critical", label: "Elevated" },
  { value: "Warning", label: "Moderate" },
  { value: "Normal", label: "Low" },
] as const;

function trendTone(trend: DoctorVitalMonitorRow["trend"]) {
  if (trend === "up") return "text-destructive";
  if (trend === "down") return "text-success";
  return "text-muted-foreground";
}

function VitalTrendIndicator({
  trend,
  className,
}: {
  trend: DoctorVitalMonitorRow["trend"];
  className?: string;
}) {
  const tone = trendTone(trend);
  if (trend === "flat") {
    return (
      <span className={cn("font-medium", tone, className)} aria-hidden>
        —
      </span>
    );
  }

  const icon = trend === "up" ? ArrowUpRight01Icon : ArrowDownRight01Icon;
  return (
    <AppIcon
      icon={icon}
      size={BADGE_ICON_SIZE}
      className={cn("inline-block shrink-0", tone, className)}
      aria-hidden
    />
  );
}

function VitalMonitorMobileCard({ row }: { row: DoctorVitalMonitorRow }) {
  return (
    <Link
      href={`/patients/${row.patientId}/vitals`}
      className="block min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <article className={cn(dashboardCardClass, "p-3")}>
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn(typo.headingS, "truncate text-foreground")}>
              {row.patientName}
            </h3>
            <p className={cn(typo.bodyS, "mt-0.5 text-muted-foreground")}>
              {row.patientCode}
            </p>
          </div>
          <VitalMonitorStatusBadge status={row.status} className="shrink-0" />
        </header>

        <div className="mt-3 flex items-center justify-between gap-3">
          <span className={cn(typo.bodyM, "font-medium text-foreground")}>
            {row.metric}
          </span>
          <span className="inline-flex shrink-0 items-center justify-end gap-1 text-right font-sans text-base font-semibold leading-6 tabular-nums text-foreground">
            {row.value}
            <VitalTrendIndicator trend={row.trend} />
          </span>
        </div>

        <p className={cn(typo.caption, "mt-3 text-muted-foreground")}>
          {row.recordedAt}
        </p>
      </article>
    </Link>
  );
}

function applyMobileFilters(
  rows: DoctorVitalMonitorRow[],
  filters: Record<string, string[]>,
) {
  return rows.filter((row) => {
    const metrics = filters.metric;
    if (metrics?.length && !metrics.includes(row.metric)) return false;
    const statuses = filters.status;
    if (statuses?.length && !statuses.includes(row.status)) return false;
    return true;
  });
}

export function DoctorVitalsView() {
  const rows = getDoctorVitalsMonitor();
  const [query, setQuery] = useState("");
  const [mobileFilters, setMobileFilters] = useState<
    Record<string, string[]>
  >({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const metricFilterOptions = useMemo(
    () =>
      [...new Set(rows.map((row) => row.metric))].map((metric) => ({
        value: metric,
        label: metric,
      })),
    [rows],
  );

  const mobileFilterGroups = useMemo<
    DataTableFilterGroup<DoctorVitalMonitorRow>[]
  >(
    () => [
      {
        id: "metric",
        label: "Metric",
        options: metricFilterOptions,
        matches: (row, selected) =>
          selected.length === 0 || selected.includes(row.metric),
      },
      {
        id: "status",
        label: "Status",
        options: [...STATUS_FILTER_OPTIONS],
        matches: (row, selected) =>
          selected.length === 0 || selected.includes(row.status),
      },
    ],
    [metricFilterOptions],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      [row.patientName, row.patientCode, row.metric, row.value, row.status].some(
        (value) => value.toLowerCase().includes(needle),
      ),
    );
  }, [query, rows]);

  const mobileFiltered = useMemo(
    () => applyMobileFilters(filtered, mobileFilters),
    [filtered, mobileFilters],
  );

  const pageCount = Math.max(
    1,
    Math.ceil(mobileFiltered.length / pageSize) || 1,
  );
  const safePage = Math.min(Math.max(1, page), pageCount);

  const [prevMobileKey, setPrevMobileKey] = useState({
    query,
    pageSize,
    mobileFilters,
  });
  if (
    prevMobileKey.query !== query ||
    prevMobileKey.pageSize !== pageSize ||
    prevMobileKey.mobileFilters !== mobileFilters
  ) {
    setPrevMobileKey({ query, pageSize, mobileFilters });
    if (page !== 1) setPage(1);
  } else if (page !== safePage) {
    setPage(safePage);
  }

  const pagedMobileRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return mobileFiltered.slice(start, start + pageSize);
  }, [mobileFiltered, pageSize, safePage]);

  const activeMobileFilterCount = Object.values(mobileFilters).reduce(
    (count, values) => count + values.length,
    0,
  );

  function toggleMobileFilter(groupId: string, value: string) {
    setMobileFilters((current) => {
      const existing = current[groupId] ?? [];
      const nextValues = existing.includes(value)
        ? existing.filter((item) => item !== value)
        : [...existing, value];
      const next = { ...current };
      if (nextValues.length === 0) delete next[groupId];
      else next[groupId] = nextValues;
      return next;
    });
  }

  const columns = useMemo<DataTableColumn<DoctorVitalMonitorRow>[]>(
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
            href={`/patients/${row.patientId}/vitals`}
          />
        ),
      },
      {
        id: "metric",
        header: "Metric",
        className: "w-40",
        sortValue: (row) => row.metric,
        filterValue: (row) => row.metric,
        cell: (row) => row.metric,
      },
      {
        id: "value",
        header: "Value",
        className: "w-32",
        cellClassName: "whitespace-nowrap tabular-nums",
        sortValue: (row) => row.value,
        cell: (row) => (
          <span className="inline-flex items-center gap-1">
            {row.value}
            <VitalTrendIndicator trend={row.trend} />
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        className: "w-32",
        sortValue: (row) => row.status,
        filterValue: (row) => vitalMonitorStatusConfig(row.status).label,
        cell: (row) => <VitalMonitorStatusBadge status={row.status} />,
      },
      {
        id: "recordedAt",
        header: "Recorded",
        className: "w-40",
        cellClassName: "whitespace-nowrap",
        sortValue: (row) => row.recordedAt,
        cell: (row) => row.recordedAt,
      },
      {
        id: "chevron",
        header: <span className="sr-only">Open</span>,
        className: "w-12",
        cellClassName: "text-right",
        cell: (row) => (
          <Link
            href={`/patients/${row.patientId}/vitals`}
            aria-label={`Open vitals for ${row.patientName}`}
            className="inline-flex text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronIcon direction="right" size={BADGE_ICON_SIZE} />
          </Link>
        ),
      },
    ],
    [],
  );

  const search = (
    <TableSearch
      value={query}
      onChange={setQuery}
      placeholder="Search vitals…"
      aria-label="Search vitals"
      className="h-dash-control min-h-dash-control min-w-0 flex-1 lg:w-96 lg:max-w-full lg:flex-none"
    />
  );

  return (
    <AppPageFrame>
      <DashboardReveal className={cn(dashboardPageShellClass)}>
        <PageHeader
          title="Vitals Monitoring"
          subtitle="Monitor out-of-range readings across your patient panel."
        />

        <section className={cn(dashboardCardClass, "flex flex-col gap-3 p-5 lg:hidden")}>
          <div className="flex min-w-0 items-center gap-2">
            {search}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  className={cn(
                    "shrink-0 border border-border bg-transparent hover:bg-accent",
                    activeMobileFilterCount > 0 &&
                      "border-primary/30 text-primary hover:text-ring",
                  )}
                >
                  <AppIcon icon={FilterIcon} />
                  <span className="sr-only">Filter</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 rounded-md border border-border bg-card p-2 shadow-lg"
              >
                {mobileFilterGroups.map((group, groupIndex) => (
                  <div key={group.id}>
                    {groupIndex > 0 ? <DropdownMenuSeparator /> : null}
                    <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                      {group.label}
                    </DropdownMenuLabel>
                    {group.options.map((option) => (
                      <DropdownMenuCheckboxItem
                        key={option.value}
                        checked={(mobileFilters[group.id] ?? []).includes(
                          option.value,
                        )}
                        onCheckedChange={() =>
                          toggleMobileFilter(group.id, option.value)
                        }
                        onSelect={(event) => event.preventDefault()}
                        className="cursor-pointer"
                      >
                        {option.label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </div>
                ))}
                {activeMobileFilterCount > 0 ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        setMobileFilters({});
                      }}
                      className="cursor-pointer text-muted-foreground"
                    >
                      Clear filters
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <ul className="flex flex-col gap-3">
            {pagedMobileRows.map((row) => (
              <li key={row.id}>
                <VitalMonitorMobileCard row={row} />
              </li>
            ))}
          </ul>

          {mobileFiltered.length > 0 ? (
            <TablePaginationBar
              total={mobileFiltered.length}
              page={safePage}
              pageSize={pageSize}
              pageSizes={[...PAGE_SIZES]}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          ) : null}
        </section>

        <div className="hidden lg:block">
          <DataTable
            rowSelection={false}
            toolbar={false}
            leading={search}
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