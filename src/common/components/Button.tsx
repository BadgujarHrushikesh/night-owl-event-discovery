import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/common/helpers";

export type ButtonVariant = "primary" | "secondary" | "amber" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-strong text-accent-strong-ink hover:bg-accent-hover shadow-sm border border-transparent",
  secondary:
    "bg-surface-elevated text-foreground hover:bg-surface border border-border-strong",
  amber:
    "bg-amber text-amber-ink hover:brightness-105 shadow-sm border border-transparent font-semibold",
  ghost:
    "bg-transparent text-foreground hover:bg-surface-elevated border border-transparent",
  outline:
    "bg-transparent text-foreground hover:bg-surface-elevated border border-border-strong",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "min-h-11 px-4 py-2 text-sm gap-2 rounded-xl",
  lg: "min-h-12 px-6 py-3 text-base gap-2.5 rounded-xl",
  icon: "h-11 w-11 p-0 rounded-xl justify-center",
};

/**
 * Reusable accessible button primitive with data-mapped variants and 44px default touch targets.
 */
export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      {leftIcon ? <span className="shrink-0">{leftIcon}</span> : null}
      {children}
      {rightIcon ? <span className="shrink-0">{rightIcon}</span> : null}
    </button>
  );
}
