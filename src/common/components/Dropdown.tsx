"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/common/helpers";

export interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface DropdownProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  label: string;
  options: ReadonlyArray<DropdownOption>;
  hideLabel?: boolean;
  hint?: string;
}

/**
 * Labelled native `<select>` dropdown primitive for WCAG 2.2 AA keyboard and screen-reader support.
 */
export function Dropdown({
  label,
  options,
  hideLabel = false,
  hint,
  id,
  className,
  ...rest
}: DropdownProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={selectId}
        className={cn(
          "text-xs font-semibold uppercase tracking-wider text-muted",
          hideLabel && "sr-only"
        )}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-describedby={hintId}
          className="min-h-11 w-full appearance-none rounded-xl border border-border-strong bg-surface px-3.5 pr-10 text-sm font-medium text-foreground transition-colors hover:border-accent focus:border-accent disabled:cursor-not-allowed disabled:opacity-50"
          {...rest}
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted"
        >
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </div>
      {hint ? (
        <p id={hintId} className="text-xs text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
