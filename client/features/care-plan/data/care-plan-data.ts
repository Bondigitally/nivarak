export type CarePlanActionStatus = "On Track" | "At Risk" | "Done";

export type CarePlanAction = {
  id: string;
  action: string;
  owner: string;
  timeframe: string;
  status: CarePlanActionStatus;
};

export type CarePlanReferral = {
  id: string;
  label: string;
  status: "Scheduled" | "Pending";
  icon: "walking" | "nutrition";
};

export type CarePlanSnapshot = {
  actions: CarePlanAction[];
  referrals: CarePlanReferral[];
  callTriggers: string[];
};

const MOCK_CARE_PLAN: CarePlanSnapshot = {
  actions: [
    {
      id: "ca1",
      action: "Falls prevention: strength and balance programme",
      owner: "Physiotherapist",
      timeframe: "6-week review",
      status: "On Track",
    },
    {
      id: "ca2",
      action: "Medication review and deprescribing",
      owner: "Doctor",
      timeframe: "Next clinic visit",
      status: "At Risk",
    },
    {
      id: "ca3",
      action: "Hypertension control plan",
      owner: "Nurse",
      timeframe: "Weekly review",
      status: "On Track",
    },
    {
      id: "ca4",
      action: "Nutritional support with dietitian",
      owner: "Dietitian",
      timeframe: "Until next review",
      status: "On Track",
    },
    {
      id: "ca5",
      action: "Home safety assessment",
      owner: "Occupational therapist",
      timeframe: "Before next home visit",
      status: "Done",
    },
  ],
  referrals: [
    {
      id: "cr1",
      label: "Physical Therapy",
      status: "Scheduled",
      icon: "walking",
    },
    {
      id: "cr2",
      label: "Nutritionist",
      status: "Pending",
      icon: "nutrition",
    },
  ],
  callTriggers: [
    "Fever above 101°F",
    "Shortness of breath at rest",
    "Sudden weight gain (>2 lbs/day)",
  ],
};

export function getCarePlanSnapshot(): CarePlanSnapshot | null {
  return MOCK_CARE_PLAN;
}
