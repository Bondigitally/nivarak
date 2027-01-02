"use client";

import { useState } from "react";
import { VitalIntroCard } from "@/features/vitals/components/VitalIntroCard";
import { VitalsTrendCard } from "@/features/vitals/components/VitalsTrendCard";
import { VitalsRecentLog } from "@/features/vitals/components/VitalsRecentLog";
import { dashboardGridFullClass } from "@/features/dashboard/data/dashboard-styles";
import {
  vitalsTrendsChartColumnClass,
  vitalsTrendsGridClass,
  vitalsTrendsIntroColumnClass,
  vitalsTrendsIntroDividerClass,
  vitalsTrendsMainCardClass,
  vitalsTrendsMainCardInnerClass,
} from "@/features/vitals/vitals-trends-layout";
import type { VitalMetricId } from "@/features/vitals/vitals-types";

/** Vitals trend intro + chart + recent log — shared by patient health vitals and doctor chart tab. */
export function VitalsTrendsSection() {
  const [activeVital, setActiveVital] = useState<VitalMetricId>("bp");

  return (
    <div className={vitalsTrendsGridClass}>
      <section className={vitalsTrendsMainCardClass} aria-label="Vitals trend">
        <div className={vitalsTrendsMainCardInnerClass}>
          <div className={vitalsTrendsIntroColumnClass}>
            <VitalIntroCard
              vitalId={activeVital}
              bare
              className="min-h-0 flex-1"
            />
          </div>
          <div className={vitalsTrendsIntroDividerClass} aria-hidden />
          <div className={vitalsTrendsChartColumnClass}>
            <VitalsTrendCard
              bare
              activeTab={activeVital}
              onActiveTabChange={setActiveVital}
            />
          </div>
        </div>
      </section>

      <div className={dashboardGridFullClass}>
        <VitalsRecentLog />
      </div>
    </div>
  );
}