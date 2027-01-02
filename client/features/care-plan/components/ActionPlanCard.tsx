"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  DataTable,
  DataTableIdentity,
  TablePaginationBar,
  type DataTableColumn,
  type DataTableFilterGroup,
} from "@/components/shared/data-table";
import { TableSearch } from "@/components/shared/table-search";
import {
  cardTitleClass,
  dashboardCardClass,
  dashboardCardStackClass,
  dashboardGridStackClass,
  statusBadgeClass,
} from "@/features/dashboard/data/dashboard-styles";
import { typo } from "@/lib/tokens/typography";
import type {
  CarePlanAction,
  CarePlanActionStatus,
} from "@/features/care-plan/data/care-plan-data";
import { ActionPlanStatusControl } from "@/features/care-plan/components/ActionPlanStatusControl";

const PAGE_SIZES = [10, 15, 25, 50];

const STATUS_OPTIONS: CarePlanAction["status"][] = [
  "On Track",
  "At Risk",
  "Done",
];

function OwnerBadge({ owner }: { owner: string }) {
  return (
    <span className={cn(statusBadgeClass, "bg-muted text-muted-foreground")}>
      {owner}
    </span>
  );
}

function statusRank(status: CarePlanAction["status"]) {
  if (status === "At Risk") return 2;
  if (status === "On Track") return 1;
  return 0;
}

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function matchesActionQuery(row: CarePlanAction, needle: string) {
  return [row.action, row.owner, row.timeframe, row.status].some((value) =>
    value.toLowerCase().includes(needle),
  );
}

export function ActionPlanHeading({ canEditStatus = false }: { canEditStatus?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className={cardTitleClass}>Action plan</h2>
      <p className={typo.bodyM}>
        {canEditStatus
          ? "Update intervention status after review."
          : "Ongoing care-plan interventions, who owns them, and whether each is on track."}
      </p>
    </div>
  );
}

function buildColumns(
  canEditStatus: boolean,
  onStatusChange?: (id: string, status: CarePlanActionStatus) => void,
): DataTableColumn<CarePlanAction>[] {
  return [
    {
      id: "action",
      header: "Action",
      sortValue: (row) => row.action,
      cell: (row) => <DataTableIdentity title={row.action} />,
    },
    {
      id: "owner",
      header: "Owner",
      className: "w-44",
      sortValue: (row) => row.owner,
      cell: (row) => <OwnerBadge owner={row.owner} />,
    },
    {
      id: "timeframe",
      header: "Timeframe",
      className: "w-44",
      cellClassName: "whitespace-nowrap",
      sortValue: (row) => row.timeframe,
      cell: (row) => row.timeframe,
    },
    {
      id: "status",
      header: "Status",
      className: "w-36",
      sortValue: (row) => statusRank(row.status),
      sortKind: "number",
      cell: (row) => (
        <ActionPlanStatusControl
          status={row.status}
          canEdit={canEditStatus}
          onStatusChange={
            onStatusChange
              ? (status) => onStatusChange(row.id, status)
              : undefined
          }
        />
      ),
    },
  ];
}

function ActionPlanMobileCard({
  row,
  canEditStatus,
  onStatusChange,
}: {
  row: CarePlanAction;
  canEditStatus: boolean;
  onStatusChange?: (id: string, status: CarePlanActionStatus) => void;
}) {
  return (
    <article className={cn(dashboardCardClass, "p-3")}>
      <header className="flex items-start justify-between gap-3">
        <h3 className={cn(typo.headingS, "min-w-0 text-foreground")}>
          {row.action}
        </h3>
        <ActionPlanStatusControl
          status={row.status}
          canEdit={canEditStatus}
          onStatusChange={
            onStatusChange
              ? (status) => onStatusChange(row.id, status)
              : undefined
          }
        />
      </header>
      <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <dt className={cn(typo.caption, "text-muted-foreground")}>Owner</dt>
          <dd>
            <OwnerBadge owner={row.owner} />
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className={cn(typo.caption, "text-muted-foreground")}>
            Timeframe
          </dt>
          <dd className={cn(typo.caption, "text-muted-foreground")}>
            {row.timeframe}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function ActionPlanCard({
  actions,
  canEditStatus = false,
  onStatusChange,
}: {
  actions: CarePlanAction[];
  canEditStatus?: boolean;
  onStatusChange?: (id: string, status: CarePlanActionStatus) => void;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const columns = useMemo(
    () => buildColumns(canEditStatus, onStatusChange),
    [canEditStatus, onStatusChange],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return actions;
    return actions.filter((row) => matchesActionQuery(row, needle));
  }, [actions, query]);

  const filterGroups = useMemo<DataTableFilterGroup<CarePlanAction>[]>(() => {
    const owners = uniqueSorted(actions.map((row) => row.owner));
    const timeframes = uniqueSorted(actions.map((row) => row.timeframe));
    return [
      {
        id: "owner",
        label: "Owner",
        options: owners.map((value) => ({ value, label: value })),
        matches: (row, selected) => selected.includes(row.owner),
      },
      {
        id: "timeframe",
        label: "Timeframe",
        options: timeframes.map((value) => ({ value, label: value })),
        matches: (row, selected) => selected.includes(row.timeframe),
      },
      {
        id: "status",
        label: "Status",
        options: STATUS_OPTIONS.map((value) => ({ value, label: value })),
        matches: (row, selected) => selected.includes(row.status),
      },
    ];
  }, [actions]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize) || 1);
  const safePage = Math.min(Math.max(1, page), pageCount);

  const [prevQuery, setPrevQuery] = useState(query);
  const [prevPageSize, setPrevPageSize] = useState(pageSize);
  if (prevQuery !== query || prevPageSize !== pageSize) {
    setPrevQuery(query);
    setPrevPageSize(pageSize);
    if (page !== 1) setPage(1);
  } else if (page !== safePage) {
    setPage(safePage);
  }

  const pagedActions = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, pageSize, safePage]);

  const search = (
    <TableSearch
      value={query}
      onChange={setQuery}
      placeholder="Search actions…"
      aria-label="Search actions"
    />
  );

  return (
    <>
      <section className={cn(dashboardGridStackClass, "lg:hidden")}>
        <ActionPlanHeading canEditStatus={canEditStatus} />
        {search}
        <ul className={dashboardCardStackClass}>
          {pagedActions.map((row) => (
            <li key={row.id}>
              <ActionPlanMobileCard
                row={row}
                canEditStatus={canEditStatus}
                onStatusChange={onStatusChange}
              />
            </li>
          ))}
        </ul>
        {filtered.length > 0 ? (
          <div className="rounded-lg border border-border bg-card py-3">
            <TablePaginationBar
              total={filtered.length}
              page={safePage}
              pageSize={pageSize}
              pageSizes={PAGE_SIZES}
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
          leading={<ActionPlanHeading canEditStatus={canEditStatus} />}
          tools={search}
          columns={columns}
          data={filtered}
          getRowId={(row) => row.id}
          filterGroups={filterGroups}
          defaultPageSize={15}
        />
      </div>
    </>
  );
}
