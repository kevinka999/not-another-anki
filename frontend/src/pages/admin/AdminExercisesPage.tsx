import { useCallback, useEffect, useState, type FormEvent } from "react";

import { api } from "../../api/client";
import type { AdminExercise, Category, Collection } from "../../api/types";
import { ErrorState, LoadingState } from "../../components/atoms/AsyncState";
import { Button } from "../../components/atoms/Button";
import {
  Field,
  SelectInput,
  TextArea,
  TextInput,
} from "../../components/atoms/Field";
import { StatusPill } from "../../components/atoms/StatusPill";

export function exerciseFormPayload(form: FormData) {
  const list = (name: string) =>
    String(form.get(name) ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

  return {
    collectionId: String(form.get("collectionId")),
    categoryIds: form.getAll("categoryIds").map(String),
    type: "fill_in_blank",
    level: Number(form.get("level")),
    status: String(form.get("status") ?? "draft"),
    content: {
      prompt: { kind: "text", text: String(form.get("prompt")), blankCount: 1 },
      answer: {
        canonical: String(form.get("canonical")),
        acceptedAlternatives: list("alternatives"),
        comparison: String(form.get("comparison")),
      },
      translation: String(form.get("translation")),
      explanation: String(form.get("explanation")),
      hints: list("hints"),
    },
  };
}

export function exerciseFilterPath(filters: Record<string, string>) {
  return `/admin/exercises?${new URLSearchParams(Object.entries(filters).filter(([, value]) => value))}`;
}

export function AdminExercisesPage() {
  const [exercises, setExercises] = useState<AdminExercise[] | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<AdminExercise | null>(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    collectionId: "",
    categoryId: "",
    status: "",
    type: "",
    level: "",
  });

  const load = useCallback(() => {
    setError("");
    void Promise.all([
      api<AdminExercise[]>(exerciseFilterPath(filters)),
      api<Collection[]>("/admin/collections"),
      api<Category[]>("/admin/categories?studyLanguage=de"),
    ])
      .then(([e, c, k]) => {
        setExercises(e);
        setCollections(c);
        setCategories(k);
      })
      .catch((value: unknown) =>
        setError(
          value instanceof Error ? value.message : "Could not load exercises",
        ),
      );
  }, [filters]);

  useEffect(load, [load]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const payload = exerciseFormPayload(new FormData(event.currentTarget));

      await api(
        editing ? `/admin/exercises/${editing.id}` : "/admin/exercises",
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );

      setEditing(null);
      event.currentTarget.reset();
      load();
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not save exercise",
      );
    }
  };

  const status = async (
    item: AdminExercise,
    next: "published" | "archived",
  ) => {
    try {
      await api(`/admin/exercises/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });

      load();
    } catch (value) {
      setError(
        value instanceof Error
          ? value.message
          : "Could not change exercise status",
      );
    }
  };

  if (!exercises) {
    return error ? <ErrorState message={error} /> : <LoadingState />;
  }

  return (
    <section>
      <h1 className="text-3xl font-black">Exercise authoring</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 rounded-card bg-white p-4 shadow-card md:grid-cols-5">
        <SelectInput
          aria-label="Collection filter"
          value={filters.collectionId}
          onChange={(e) =>
            setFilters({ ...filters, collectionId: e.target.value })
          }
        >
          <option value="">All collections</option>
          {collections.map((c) => (
            <option
              key={c.id}
              value={c.id}
            >
              {c.name}
            </option>
          ))}
        </SelectInput>
        <SelectInput
          aria-label="Category filter"
          value={filters.categoryId}
          onChange={(e) =>
            setFilters({ ...filters, categoryId: e.target.value })
          }
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option
              key={c.id}
              value={c.id}
            >
              {c.name}
            </option>
          ))}
        </SelectInput>
        <SelectInput
          aria-label="Status filter"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All statuses</option>
          <option>draft</option>
          <option>published</option>
          <option>archived</option>
        </SelectInput>
        <SelectInput
          aria-label="Type filter"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option value="">All types</option>
          <option value="fill_in_blank">fill_in_blank</option>
        </SelectInput>
        <TextInput
          aria-label="Level filter"
          type="number"
          min="1"
          max="10"
          placeholder="Level"
          value={filters.level}
          onChange={(e) => setFilters({ ...filters, level: e.target.value })}
        />
      </div>
      {error && (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      )}
      <form
        key={editing?.id ?? "new"}
        onSubmit={(e) => void save(e)}
        className="mt-6 grid gap-4 rounded-card bg-white p-5 shadow-card md:grid-cols-2"
      >
        <h2 className="text-xl font-bold md:col-span-2">
          {editing ? "Edit exercise" : "New fill-in-the-blank exercise"}
        </h2>
        <Field label="Collection">
          <SelectInput
            name="collectionId"
            required
            defaultValue={editing?.collectionId}
          >
            {collections.map((c) => (
              <option
                key={c.id}
                value={c.id}
              >
                {c.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Level">
          <TextInput
            name="level"
            type="number"
            min="1"
            max="10"
            required
            defaultValue={editing?.level ?? 1}
          />
        </Field>
        <Field label="Categories">
          <select
            name="categoryIds"
            multiple
            className="mt-2 min-h-28 w-full rounded-xl border p-3"
            defaultValue={editing?.categoryIds}
          >
            {categories.map((c) => (
              <option
                key={c.id}
                value={c.id}
              >
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <SelectInput
            name="status"
            defaultValue={editing?.status ?? "draft"}
          >
            <option>draft</option>
            <option>published</option>
            <option>archived</option>
          </SelectInput>
        </Field>
        <Field label="Prompt (use ___ for the blank)">
          <TextArea
            name="prompt"
            required
            defaultValue={editing?.content.prompt.text}
          />
        </Field>
        <Field label="Canonical answer">
          <TextInput
            name="canonical"
            required
            defaultValue={editing?.content.answer.canonical}
          />
        </Field>
        <Field label="Accepted alternatives (comma-separated)">
          <TextInput
            name="alternatives"
            defaultValue={editing?.content.answer.acceptedAlternatives?.join(
              ", ",
            )}
          />
        </Field>
        <Field label="Comparison">
          <SelectInput
            name="comparison"
            defaultValue={
              editing?.content.answer.comparison ?? "case_insensitive_trimmed"
            }
          >
            <option value="case_insensitive_trimmed">
              Ignore case and outer spaces
            </option>
            <option value="exact">Exact</option>
          </SelectInput>
        </Field>
        <Field label="Portuguese translation">
          <TextArea
            name="translation"
            defaultValue={editing?.content.translation}
          />
        </Field>
        <Field label="Portuguese explanation">
          <TextArea
            name="explanation"
            defaultValue={editing?.content.explanation}
          />
        </Field>
        <Field label="Hints (comma-separated)">
          <TextInput
            name="hints"
            defaultValue={editing?.content.hints?.join(", ")}
          />
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit">
            {editing ? "Save changes" : "Create exercise"}
          </Button>
          {editing && (
            <Button
              type="button"
              className="bg-slate-600"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
      <div className="mt-6 grid gap-3">
        {exercises.map((item) => (
          <article
            key={item.id}
            className="rounded-card bg-white p-5 shadow-card"
          >
            <div className="flex justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  Level {item.level} · {item.type}
                </p>
                <h2 className="font-bold">{item.content.prompt.text}</h2>
              </div>
              <StatusPill status={item.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                className="bg-slate-700"
                onClick={() => setEditing(item)}
              >
                Edit
              </Button>
              {item.status === "draft" && (
                <Button onClick={() => void status(item, "published")}>
                  Publish
                </Button>
              )}
              {item.status !== "archived" && (
                <Button
                  className="bg-danger"
                  onClick={() => void status(item, "archived")}
                >
                  Archive
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
