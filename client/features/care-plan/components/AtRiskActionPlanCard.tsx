"use client";

import Link from "next/link";
import { Plant01Icon } from "@hugeicons/core-free-icons";
import {
  EmptyState,
  SectionTitle,
} from "@/features/dashboard/components/EmptyState";
import {
  dashboardCardClass,
  dashboardCardHeaderClass,
  dashboardCardListClass,
  dashboardDividedItemClass,
  dashboardDividedRowClass,
  dashboardPreviewRowClass,
  dashboardRowDividerClass,
} from "@/features/dashboard/data/dashboard-styles";
import { ActionStatusBadge } from "@/features/care-plan/components/ActionPlanStatusControl";
import {
  getAtRiskCarePlanActions,
  useCarePlanStore,
} from "@/features/care-plan/store/care-plan-store";
import { getDoctorPatientById } from "@/features/patients/data/doctor-patients-data";
import { typo } from "@/lib/tokens/typography";
import { cn } from "@/lib/utils";

export function AtRiskActionPlanCard() {
  const actionsByPatient = useCarePlanStore((s) => s.actionsByPatient);
  const items = getAtRiskCarePlanActions(actionsByPatient).filter(
    ({ patientId }) => Boolean(getDoctorPatientById(patientId)),
  );

  return (
    <section
      className={cn(dashboardCardClass, "flex h-full min-h-0 flex-col p-5")}
    >
      <div className={dashboardCardHeaderClass}>
        <SectionTitle info="Care-plan interventions marked at risk. Open a patient plan to update the status after review.">
          Action plan at risk
        </SectionTitle>
      </div>
      {items.length > 0 ? (
        <ul className={dashboardCardListClass}>
          {items.map(({ patientId, action }, index) => {
            const patient = getDoctorPatientById(patientId);
            return (
              <li key={action.id} className={dashboardDividedItemClass}>
                {index > 0 ? (
                  <div className={dashboardRowDividerClass} aria-hidden />
                ) : null}
                <Link
                  href={`/patients/${patientId}/care-plan`}
                  className={cn(
                    dashboardDividedRowClass,
                    dashboardPreviewRowClass,
                    "-mx-2 justify-between",
                  )}
                >
                  <div className="min-w-0">
                    <p className={cn(typo.headingS, "truncate")}>
                      {action.action}
                    </p>
                    <p
                      className={cn(
                        typo.caption,
                        "truncate text-muted-foreground",
                      )}
                    >
                      {patient?.name ?? "Patient"} · {action.owner}
                    </p>
                  </div>
                  <ActionStatusBadge status={action.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={Plant01Icon}
          title="No at-risk interventions"
          body="When a care-plan action is marked at risk, it will show up here for review."
          className="min-h-0"
        />
      )}
    </section>
  );
}
