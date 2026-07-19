import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { api } from "../api/client";
import type {
  Category,
  Collection,
  Progress,
  StudySession,
} from "../api/types";
import { ErrorState, LoadingState } from "../components/atoms/AsyncState";
import { Button } from "../components/atoms/Button";
import { MetricCard } from "../components/molecules/MetricCard";

export function CollectionPage() {
  const { collectionId = "" } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<{
    collection: Collection;
    progress: Progress;
    categories: Category[];
  } | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    void Promise.all([
      api<Collection[]>("/study-collections?studyLanguage=de"),
      api<Progress>(`/study-collections/${collectionId}/progress`),
      api<Category[]>(`/study-collections/${collectionId}/categories`),
    ])
      .then(([items, progress, categories]) => {
        const collection = items.find((item) => item.id === collectionId);

        if (!collection) {
          throw new Error("Collection is unavailable");
        }

        setData({ collection, progress, categories });
      })
      .catch((value: unknown) =>
        setError(
          value instanceof Error ? value.message : "Could not load collection",
        ),
      );
  }, [collectionId]);

  const start = async () => {
    setStarting(true);
    setError("");

    try {
      const session = await api<StudySession>("/study-sessions", {
        method: "POST",
        body: JSON.stringify({
          collectionId,
          ...(categoryId ? { categoryId } : {}),
        }),
      });

      navigate(`/study/${session.id}`, { state: { session } });
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not start session",
      );
      setStarting(false);
    }
  };

  if (error && !data) {
    return <ErrorState message={error} />;
  }

  if (!data) {
    return <LoadingState label="Loading progress…" />;
  }

  const p = data.progress;

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-widest text-accent">
        {data.collection.studyLanguage}
      </p>
      <h1 className="mt-2 text-4xl font-black">{data.collection.name}</h1>
      {data.collection.description && (
        <p className="mt-3 text-muted">{data.collection.description}</p>
      )}
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard
          value={p.new}
          label="New"
        />
        <MetricCard
          value={p.learning}
          label="Learning"
        />
        <MetricCard
          value={p.dueToday}
          label="Due today"
          note="May overlap other groups"
        />
        <MetricCard
          value={p.masteredReviewing}
          label="Mastered / reviewing"
          note="Still returns for review"
        />
      </div>
      {data.categories.length > 0 && (
        <label className="mt-7 block max-w-sm font-semibold">
          Focus category
          <select
            className="mt-2 min-h-[var(--touch-target)] w-full rounded-xl border bg-surface px-3"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">All categories</option>
            {data.categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <div className="mt-5">
          <ErrorState message={error} />
        </div>
      )}
      <Button
        className="mt-8 w-full sm:w-auto"
        disabled={starting}
        onClick={() => void start()}
      >
        {starting ? "Starting…" : "Start practice"}
      </Button>
    </section>
  );
}
