import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api/client";
import type { Collection } from "../api/types";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/atoms/AsyncState";

export function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    setCollections(null);
    void api<Collection[]>("/study-collections?studyLanguage=de")
      .then(setCollections)
      .catch((value: unknown) =>
        setError(
          value instanceof Error ? value.message : "Could not load collections",
        ),
      );
  }, []);

  useEffect(load, [load]);

  if (error) {
    return (
      <ErrorState
        message={error}
        retry={load}
      />
    );
  }

  if (!collections) {
    return <LoadingState label="Loading collections…" />;
  }

  if (!collections.length) {
    return (
      <EmptyState
        title="No collections yet"
        message="Published learning content will appear here."
      />
    );
  }

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-widest text-accent">
        Choose your practice
      </p>
      <h1 className="mt-2 text-4xl font-black">German collections</h1>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            to={`/collections/${collection.id}`}
            className="rounded-card bg-surface p-6 shadow-card transition hover:-translate-y-1"
          >
            <span className="text-xs font-bold uppercase text-muted">
              {collection.studyLanguage}
            </span>
            <h2 className="mt-2 text-2xl font-bold">{collection.name}</h2>
            {collection.description && (
              <p className="mt-2 text-muted">{collection.description}</p>
            )}
            <p className="mt-5 font-bold text-accent">View progress →</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
