/** Shared layout classes for vitals KPI cards (patient overview carousel, etc.). */

export const vitalsCardUnitTextClass =
  "shrink-0 text-sm font-medium leading-5 text-muted-foreground";

export const vitalsCardFooterClass =
  "relative z-1 mt-auto flex w-full border-t border-divider pt-3";

export const vitalsCardStatDividerClass =
  "h-9 w-px shrink-0 self-center bg-divider";

export const vitalsCardStatCellClass =
  "flex shrink-0 flex-col items-start justify-center px-3";

export const vitalsSparklineActiveDotClass =
  "pointer-events-none absolute z-[1] size-[10px] rounded-full border-2 border-card shadow-[0_0_0_1px_rgba(17,24,39,0.08)]";

export const vitalsSparklineEndpointDotClass =
  "pointer-events-none absolute z-[1] size-2.5 rounded-full border-2 border-card shadow-[0_0_0_1px_rgba(17,24,39,0.08)]";

/** Soft dot field behind the KPI sparkline only (not the metrics row). */
export const vitalsSparklineDotFieldClass =
  "pointer-events-none absolute inset-0 z-0 opacity-[0.65] [background-image:radial-gradient(circle,color-mix(in_srgb,var(--divider)_95%,transparent)_1.1px,transparent_1.4px)] [background-size:20px_16px] [background-position:10px_8px]";