"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronIcon } from "@/components/shared/ChevronIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { radius } from "@/lib/tokens/radius";
import { cn } from "@/lib/utils";

export type SegmentedControlOption<T extends string = string> = {
  id: T;
  label: string;
};

/**
 * Segmented / tabbed control.
 *
 * Default `inset` — rounded shell + sliding brand-tint pill for dashboard
 * tabbed navigation. Pass `variant="proud"` only when the taller track
 * treatment is needed (e.g. marketing filters).
 */
/** Canvas track — Surface/TableHeader on cool-gray background. */
export const SEGMENTED_TRACK_CLASS = "bg-table-header";
/** Card track — same TableHeader hex; reads clearly on white `bg-card` surfaces. */
export const SEGMENTED_TRACK_SURFACE_CLASS = "bg-table-header";
const SEGMENTED_TRACK_BY_SURFACE = {
  canvas: SEGMENTED_TRACK_CLASS,
  card: SEGMENTED_TRACK_SURFACE_CLASS,
} as const;

export type SegmentedControlSurface = keyof typeof SEGMENTED_TRACK_BY_SURFACE;

/** Inset (dashboard default) vs proud taller-pill track (marketing). */
export type SegmentedControlVariant = "proud" | "inset";

/** Inset tabs — rounded track with thin shell padding; active chip uses brand tint. */
const INSET_SHELL_CLASS =
  "relative flex w-fit max-w-full items-center gap-0.5 overflow-x-auto overscroll-x-contain rounded-full border border-border bg-card p-0.5 scrollbar-none sm:gap-1 [&::-webkit-scrollbar]:hidden";
const INSET_SEGMENT_CLASS = cn(
  "relative z-10 flex h-9 min-h-9 min-w-0 flex-1 items-center justify-center rounded-full px-2 text-xs leading-4 whitespace-nowrap transition-colors duration-200 ease-out sm:flex-none sm:px-3 sm:text-sm sm:leading-5 md:px-4",
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
);
const INSET_ACTIVE_PILL_CLASS =
  "pointer-events-none absolute z-[1] rounded-full bg-[#EBE2F4]";
const TAB_INDICATOR_TRANSITION = {
  type: "tween" as const,
  duration: 0.22,
  ease: [0.32, 0.72, 0, 1] as const,
};

const SEGMENTED_ACTIVE_TAB_CLASS =
  "border border-border bg-card shadow-[0_1px_2px_rgba(17,24,39,0.06)]";

/** Tab = Button Default height (44px). Track behind is slightly shorter so the tab sits proud. */
const SEGMENTED_MOBILE_TRIGGER_CLASS = cn(
  "flex h-dash-control min-h-dash-control w-full items-center justify-between gap-2 border border-border bg-card px-5 text-left text-sm leading-5 md:hidden",
  radius.md,
);
/** Scrollport pads vertically so the proud active pill border/shadow isn't clipped. */
const SEGMENTED_SCROLL_CLASS =
  "max-w-full overflow-x-auto overscroll-x-contain py-1 scrollbar-none [&::-webkit-scrollbar]:hidden";
const SEGMENTED_LIST_CLASS =
  "relative flex h-dash-control min-h-dash-control w-fit items-stretch";
/** 40px track centered behind 44px tabs — fill comes from `surface`, not baked in here. */
const SEGMENTED_TRACK_BAR_LAYOUT_CLASS =
  "pointer-events-none absolute top-1/2 right-0 left-0 z-0 h-10 -translate-y-1/2";
const SEGMENTED_SEGMENT_CLASS = cn(
  radius.md,
  "relative z-10 flex h-full shrink-0 items-center justify-center px-5 text-center text-sm leading-5 whitespace-nowrap select-none transition-colors duration-200 ease-out",
);

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  layoutId: _layoutId = "segmentedControlActiveTab",
  surface = "canvas",
  variant = "inset",
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly SegmentedControlOption<T>[];
  ariaLabel: string;
  /** Unique when multiple controls can mount on the same page. */
  layoutId?: string;
  /** Kept for API compatibility — canvas vs card track shades. */
  surface?: SegmentedControlSurface;
  /**
   * `inset` (default) — compact shell + sliding brand-tint pill.
   * `proud` — taller selected pill over a shorter track.
   */
  variant?: SegmentedControlVariant;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<T, HTMLButtonElement>());
  const [indicator, setIndicator] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const selected = options.find((tab) => tab.id === value);
  const collapseOnMobile = options.length > 2 && variant === "proud";

  useLayoutEffect(() => {
    const list = listRef.current;
    const active = buttonRefs.current.get(value);
    if (!list || !active) return;

    const update = () => {
      setIndicator({
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(list);
    observer.observe(active);
    return () => observer.disconnect();
  }, [value, options, variant]);

  if (variant === "inset") {
    return (
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        className={cn(INSET_SHELL_CLASS, className)}
      >
        {indicator.width > 0 ? (
          <motion.div
            aria-hidden
            className={INSET_ACTIVE_PILL_CLASS}
            initial={false}
            animate={{
              left: indicator.left,
              top: indicator.top,
              width: indicator.width,
              height: indicator.height,
            }}
            transition={
              reducedMotion ? { duration: 0 } : TAB_INDICATOR_TRANSITION
            }
          />
        ) : null}
        {options.map((tab) => {
          const isActive = value === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              ref={(node) => {
                if (node) buttonRefs.current.set(tab.id, node);
                else buttonRefs.current.delete(tab.id);
              }}
              onClick={() => onChange(tab.id)}
              className={cn(
                INSET_SEGMENT_CLASS,
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {/* Invisible semibold ghost keeps tab width stable when weight changes. */}
              <span className="inline-grid place-items-center">
                <span
                  className="invisible col-start-1 row-start-1 font-semibold"
                  aria-hidden
                >
                  {tab.label}
                </span>
                <span
                  className={cn(
                    "col-start-1 row-start-1",
                    isActive ? "font-semibold" : "font-medium",
                  )}
                >
                  {tab.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", className)}>
      {collapseOnMobile ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={ariaLabel}
              className={cn(
                SEGMENTED_MOBILE_TRIGGER_CLASS,
                "font-semibold text-foreground",
                "outline-none transition-colors hover:text-foreground",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              )}
            >
              <span className="min-w-0 truncate">{selected?.label}</span>
              <ChevronIcon
                direction="down"
                className="text-muted-foreground"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="min-w-(--radix-dropdown-menu-trigger-width) w-(--radix-dropdown-menu-trigger-width) p-1"
          >
            {options.map((tab) => (
              <DropdownMenuItem
                key={tab.id}
                className={cn(
                  "cursor-pointer px-2.5 py-2",
                  tab.id === value && "font-semibold text-foreground",
                )}
                onSelect={() => onChange(tab.id)}
              >
                {tab.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      <div
        className={cn(
          SEGMENTED_SCROLL_CLASS,
          collapseOnMobile ? "hidden md:block" : "block",
        )}
      >
        <div
          ref={listRef}
          role="tablist"
          aria-label={ariaLabel}
          className={SEGMENTED_LIST_CLASS}
        >
          <div
            aria-hidden
            className={cn(
              SEGMENTED_TRACK_BAR_LAYOUT_CLASS,
              radius.md,
              SEGMENTED_TRACK_BY_SURFACE[surface],
            )}
          />

          {indicator.width > 0 ? (
            <motion.div
              aria-hidden
              className={cn(
                "pointer-events-none absolute z-[1]",
                radius.md,
                SEGMENTED_ACTIVE_TAB_CLASS,
              )}
              initial={false}
              animate={{
                left: indicator.left,
                top: indicator.top,
                width: indicator.width,
                height: indicator.height,
              }}
              transition={
                reducedMotion ? { duration: 0 } : TAB_INDICATOR_TRANSITION
              }
            />
          ) : null}

          {options.map((tab) => {
            const isActive = value === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                ref={(node) => {
                  if (node) buttonRefs.current.set(tab.id, node);
                  else buttonRefs.current.delete(tab.id);
                }}
                onClick={() => onChange(tab.id)}
                className={cn(
                  SEGMENTED_SEGMENT_CLASS,
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="inline-grid place-items-center">
                  <span className="invisible col-start-1 row-start-1 font-semibold" aria-hidden>
                    {tab.label}
                  </span>
                  <span
                    className={cn(
                      "col-start-1 row-start-1",
                      isActive ? "font-semibold" : "font-medium",
                    )}
                  >
                    {tab.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
