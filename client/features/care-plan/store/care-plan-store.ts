import { create } from "zustand";
import {
  CURRENT_PATIENT_CARE_PLAN_ID,
  cloneCarePlanActions,
  type CarePlanAction,
  type CarePlanActionStatus,
} from "@/features/care-plan/data/care-plan-data";
import { getDoctorPatients } from "@/features/patients/data/doctor-patients-data";

type CarePlanStore = {
  actionsByPatient: Record<string, CarePlanAction[]>;
  setActionStatus: (
    patientId: string,
    actionId: string,
    status: CarePlanActionStatus,
  ) => void;
};

function seedActionPlans(): Record<string, CarePlanAction[]> {
  const plans: Record<string, CarePlanAction[]> = {
    [CURRENT_PATIENT_CARE_PLAN_ID]: cloneCarePlanActions(
      CURRENT_PATIENT_CARE_PLAN_ID,
    ),
  };

  for (const patient of getDoctorPatients()) {
    if (patient.carePlanStatus === "None") continue;
    const actions = cloneCarePlanActions(patient.id);
    // Keep one live at-risk row on the roster so the dashboard is not a wall
    // of identical mock items. Eleanor keeps the template at-risk review.
    plans[patient.id] =
      patient.id === "pt-eleanor"
        ? actions
        : actions.map((action) =>
            action.status === "At Risk"
              ? { ...action, status: "On Track" }
              : action,
          );
  }

  return plans;
}

export const useCarePlanStore = create<CarePlanStore>((set) => ({
  actionsByPatient: seedActionPlans(),

  setActionStatus: (patientId, actionId, status) =>
    set((state) => {
      const current = state.actionsByPatient[patientId];
      if (!current) return state;
      return {
        actionsByPatient: {
          ...state.actionsByPatient,
          [patientId]: current.map((action) =>
            action.id === actionId ? { ...action, status } : action,
          ),
        },
      };
    }),
}));

export function getAtRiskCarePlanActions(
  actionsByPatient: Record<string, CarePlanAction[]>,
) {
  return Object.entries(actionsByPatient).flatMap(([patientId, actions]) =>
    actions
      .filter((action) => action.status === "At Risk")
      .map((action) => ({ patientId, action })),
  );
}
