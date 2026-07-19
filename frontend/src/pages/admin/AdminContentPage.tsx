import { useCallback, useEffect, useState, type FormEvent } from "react";

import { api } from "../../api/client";
import type { Category, Collection } from "../../api/types";
import { ErrorState, LoadingState } from "../../components/atoms/AsyncState";
import { Button } from "../../components/atoms/Button";
import { Field, TextArea, TextInput } from "../../components/atoms/Field";
import { StatusPill } from "../../components/atoms/StatusPill";

type AdminCollection = Omit<Collection, "status"> & {
  status: "draft" | "published" | "archived";
};

export function AdminContentPage() {
  const [collections, setCollections] = useState<AdminCollection[] | null>(
    null,
  );
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(() => {
    setError("");
    void Promise.all([
      api<AdminCollection[]>("/admin/collections"),
      api<Category[]>("/admin/categories?studyLanguage=de"),
    ])
      .then(([c, k]) => {
        setCollections(c);
        setCategories(k);
      })
      .catch((value: unknown) =>
        setError(
          value instanceof Error
            ? value.message
            : "Could not load admin content",
        ),
      );
  }, []);

  useEffect(load, [load]);

  const createCollection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    try {
      await api("/admin/collections", {
        method: "POST",
        body: JSON.stringify({
          studyLanguage: "de",
          name: form.get("name"),
          description: form.get("description"),
          status: "draft",
        }),
      });

      event.currentTarget.reset();
      setNotice("Collection created.");
      load();
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not create collection",
      );
    }
  };

  const changeCollection = async (
    item: AdminCollection,
    patch: Partial<AdminCollection>,
  ) => {
    try {
      await api(`/admin/collections/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });

      setNotice("Collection updated.");
      load();
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not update collection",
      );
    }
  };

  const createCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    try {
      await api("/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          studyLanguage: "de",
          name: form.get("name"),
          slug: form.get("slug"),
        }),
      });

      event.currentTarget.reset();
      setNotice("Category created.");
      load();
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not create category",
      );
    }
  };

  const rename = async (item: Category) => {
    const name = window.prompt("New category name", item.name);

    if (!name || name === item.name) {
      return;
    }

    try {
      await api(`/admin/categories/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name }),
      });

      setNotice("Category renamed.");
      load();
    } catch (value) {
      setError(
        value instanceof Error ? value.message : "Could not rename category",
      );
    }
  };

  if (!collections || !categories) {
    return error ? (
      <ErrorState
        message={error}
        retry={load}
      />
    ) : (
      <LoadingState />
    );
  }

  return (
    <section>
      <h1 className="text-3xl font-black">Collections & categories</h1>
      <p className="mt-2 text-slate-600">
        This admin area is separate from learner navigation. Authentication is
        deferred for the MVP.
      </p>
      {error && (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      )}
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-emerald-100 p-3 text-emerald-900"
        >
          {notice}
        </p>
      )}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold">Collections</h2>
          <form
            onSubmit={(e) => void createCollection(e)}
            className="mt-4 grid gap-3 rounded-card bg-white p-5 shadow-card"
          >
            <Field label="Name">
              <TextInput
                name="name"
                required
              />
            </Field>
            <Field label="Description">
              <TextArea
                name="description"
                rows={2}
              />
            </Field>
            <Button type="submit">Create draft</Button>
          </form>
          <div className="mt-4 grid gap-3">
            {collections.map((item) => (
              <article
                key={item.id}
                className="rounded-card bg-white p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                  <StatusPill status={item.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    className="bg-slate-700"
                    onClick={() => {
                      const name = window.prompt("Collection name", item.name);

                      if (name) {
                        void changeCollection(item, { name });
                      }
                    }}
                  >
                    Edit
                  </Button>
                  {item.status === "draft" && (
                    <Button
                      onClick={() =>
                        void changeCollection(item, { status: "published" })
                      }
                    >
                      Publish
                    </Button>
                  )}
                  {item.status !== "archived" && (
                    <Button
                      className="bg-danger"
                      onClick={() => {
                        if (window.confirm("Archive this collection?")) {
                          void changeCollection(item, { status: "archived" });
                        }
                      }}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">Reusable categories</h2>
          <form
            onSubmit={(e) => void createCategory(e)}
            className="mt-4 grid gap-3 rounded-card bg-white p-5 shadow-card"
          >
            <Field label="Name">
              <TextInput
                name="name"
                required
              />
            </Field>
            <Field label="Slug">
              <TextInput
                name="slug"
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                required
              />
            </Field>
            <Button type="submit">Create category</Button>
          </form>
          <div className="mt-4 divide-y rounded-card bg-white shadow-card">
            {categories.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-bold">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.slug}</p>
                </div>
                <Button
                  className="bg-slate-700"
                  onClick={() => void rename(item)}
                >
                  Rename
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
