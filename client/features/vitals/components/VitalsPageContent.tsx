"use client";

import { useUserRole } from "@/components/layout/user-role-context";
import { AppPageFrame } from "@/features/dashboard/components/AppPageFrame";
import { DashboardReveal } from "@/features/dashboard/components/DashboardReveal";
import { dashboardPageShellClass } from "@/features/dashboard/data/dashboard-styles";
import { VitalsTrendsPageHeader } from "@/features/vitals/components/VitalsTrendsPageHeader";
import { VitalsTrendsSection } from "@/features/vitals/components/VitalsTrendsSection";
import { DoctorVitalsView } from "@/features/vitals/views/doctor";
import { cn } from "@/lib/utils";

export function VitalsPageContent() {
  const { role } = useUserRole();

  if (role === "doctor") {
    return <DoctorVitalsView />;
  }

  return (
    <AppPageFrame>
      <DashboardReveal className={cn(dashboardPageShellClass)}>
        <VitalsTrendsPageHeader />
        <VitalsTrendsSection />
      </DashboardReveal>
    </AppPageFrame>
  );
}