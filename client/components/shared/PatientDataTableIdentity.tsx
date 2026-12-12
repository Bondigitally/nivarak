import Link from "next/link";
import { DataTableIdentity } from "@/components/shared/data-table";
import { PatientAvatar } from "@/components/shared/PatientAvatar";
import { getDoctorPatientById } from "@/features/patients/data/doctor-patients-data";

function fallbackInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

type PatientDataTableIdentityProps = {
  patientId: string;
  title: string;
  subtitle: string;
  href: string;
};

export function PatientDataTableIdentity({
  patientId,
  title,
  subtitle,
  href,
}: PatientDataTableIdentityProps) {
  const patient = getDoctorPatientById(patientId);

  return (
    <Link href={href} className="block min-w-0">
      <DataTableIdentity
        leading={
          <PatientAvatar
            initials={patient?.initials ?? fallbackInitials(title)}
            riskLevel={patient?.riskLevel ?? "low"}
            size="sm"
            src={patient?.avatarUrl}
          />
        }
        title={title}
        subtitle={subtitle}
      />
    </Link>
  );
}