// components/lawyers/NewToJuraviaBadge.tsx
// Badge reutilizabil „Neu auf Juravia”. Folosit în caruselul de homepage și,
// ulterior, în cardurile din rezultatele de căutare. Culorile vin din
// variabilele CSS definite în app/globals.css (--juravia-badge-new-*).

type NewToJuraviaBadgeProps = {
  className?: string;
};

export function NewToJuraviaBadge({ className = "" }: NewToJuraviaBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[4px] border border-(--juravia-badge-new-border) bg-(--juravia-badge-new-bg) px-1 py-1 text-center text-xs leading-none whitespace-nowrap text-(--juravia-badge-new-text) ${className}`}
    >
      Neu auf Juravia
    </span>
  );
}
