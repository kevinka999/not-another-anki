export function MetricCard({
  value,
  label,
  note,
}: {
  value: number;
  label: string;
  note?: string;
}) {
  return (
    <article className="rounded-card bg-surface p-4 shadow-card">
      <p className="text-3xl font-black">{value}</p>
      <p className="font-semibold">{label}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </article>
  );
}
