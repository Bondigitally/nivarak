"use client";

import { notFound } from "next/navigation";
import { PatientChartShell } from "@/features/patients/components/PatientChartShell";
import { getDoctorPatientById } from "@/features/patients/data/doctor-patients-data";
import { VitalsTrendsPageHeader } from "@/features/vitals/components/VitalsTrendsPageHeader";
import { VitalsTrendsSection } from "@/features/vitals/components/VitalsTrendsSection";

export function PatientVitalsPageContent({ patientId }: { patientId: string }) {
  const patient = getDoctorPatientById(patientId);

  if (!patient) notFound();

  return (
    <PatientChartShell patientId={patientId} showKpis={false}>
      <VitalsTrendsPageHeader />
      <VitalsTrendsSection />
    </PatientChartShell>
  );
}