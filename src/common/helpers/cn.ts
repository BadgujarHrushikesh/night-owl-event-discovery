/**
 * Joins conditional CSS class names without bringing in an external utility dependency.
 */
export function cn(
  ...classes: ReadonlyArray<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
