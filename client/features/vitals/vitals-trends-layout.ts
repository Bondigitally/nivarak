import {
  dashboardCardClass,
  dashboardGridClass,
  dashboardGridFullClass,
} from "@/features/dashboard/data/dashboard-styles";
import { cn } from "@/lib/utils";

export const vitalsTrendsGridClass = cn(dashboardGridClass, "items-stretch");

export const vitalsTrendsMainCardClass = cn(
  dashboardCardClass,
  dashboardGridFullClass,
  "min-h-[28rem] overflow-hidden",
);

export const vitalsTrendsMainCardInnerClass =
  "flex h-full min-h-[28rem] flex-col lg:flex-row";

export const vitalsTrendsIntroColumnClass =
  "flex w-full shrink-0 flex-col p-6 lg:w-[min(22rem,34%)]";

export const vitalsTrendsChartColumnClass = "min-w-0 flex-1 p-5";

export const vitalsTrendsIntroDividerClass =
  "hidden w-px shrink-0 self-stretch bg-border lg:my-6 lg:block";