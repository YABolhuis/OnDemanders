/**
 * Hairline rule between landing sections, using the same `line` token as the
 * feature-row separators. Deliberately outside `page-container` so it runs the
 * full page width instead of stopping at the content column. Width comes from
 * the block's own parent rather than `100vw`, which would overflow by the width
 * of a visible scrollbar.
 */
export function SectionDivider({ className = "border-line" }: { className?: string }) {
  return <hr className={`h-px border-0 border-t ${className}`} />;
}
