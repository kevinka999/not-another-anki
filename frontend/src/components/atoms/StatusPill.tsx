export function StatusPill({ status }: { status: string }) {
  const color =
    status === "published"
      ? "bg-emerald-100 text-emerald-800"
      : status === "archived"
        ? "bg-slate-200 text-slate-700"
        : "bg-amber-100 text-amber-800";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${color}`}
    >
      {status}
    </span>
  );
}
