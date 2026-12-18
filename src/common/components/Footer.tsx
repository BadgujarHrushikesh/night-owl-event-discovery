import { APP_META, LANDMARK_IDS } from "@/common/constants";
import { cn } from "@/common/helpers";

export interface FooterProps {
  className?: string;
}

/**
 * Reusable semantic site footer with city context and quick return-to-top anchor.
 */
export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        "mt-auto border-t border-border bg-surface/70 py-8 text-sm text-muted",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-display font-semibold text-foreground">
            {APP_META.NAME} - {APP_META.CITY}
          </p>
          <p className="text-xs text-subtle">{APP_META.FOOTER_NOTE}</p>
        </div>

        <a
          href={`#${LANDMARK_IDS.MAIN_CONTENT}`}
          className="inline-flex min-h-11 items-center rounded-xl border border-border px-3.5 text-xs font-medium text-lavender transition-colors hover:border-accent hover:text-foreground"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
