import { Button } from "./Button";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <p
      role="status"
      className="py-8 text-center text-muted"
    >
      {label}
    </p>
  );
}

export function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <section className="rounded-card bg-surface p-6 text-center shadow-card">
      <h2 className="font-bold">{title}</h2>
      <p className="mt-2 text-muted">{message}</p>
    </section>
  );
}

export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <section
      role="alert"
      className="rounded-card border border-danger/30 bg-surface p-5"
    >
      <p className="text-danger">{message}</p>
      {retry && (
        <Button
          className="mt-4"
          onClick={retry}
        >
          Try again
        </Button>
      )}
    </section>
  );
}
