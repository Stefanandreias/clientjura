// components/lawyers/TopRatedBadge.tsx
// Badge „Top bewertet” — folosit pe cardurile din caruselul de avocați
// top-evaluați (review-based). Culori profesionale (verde discret) din
// variabilele CSS din app/globals.css (--juravia-badge-top-*).

type TopRatedBadgeProps = {
  className?: string;
};

export function TopRatedBadge({ className = "" }: TopRatedBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] border border-(--juravia-badge-top-border) bg-(--juravia-badge-top-bg) px-1 py-1 text-center text-xs leading-none whitespace-nowrap text-(--juravia-badge-top-text) ${className}`}
    >
      Top bewertet
    </span>
  );
}
