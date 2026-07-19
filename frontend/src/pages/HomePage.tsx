import { useEffect, useState } from "react";

import { api } from "../api/client";
import { ErrorState, LoadingState } from "../components/atoms/AsyncState";

export function HomePage() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    void api<{ status: string }>("/health")
      .then(() => setState("ready"))
      .catch(() => setState("error"));
  }, []);

  if (state === "loading") {
    return <LoadingState />;
  }

  if (state === "error") {
    return <ErrorState message="The learning service is unavailable." />;
  }

  return (
    <section className="py-10">
      <p className="text-sm font-bold uppercase tracking-widest text-accent">
        Learn by doing
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">
        German that comes back at the right time.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        Short active exercises, Portuguese explanations, and simple spaced
        repetition.
      </p>
    </section>
  );
}
