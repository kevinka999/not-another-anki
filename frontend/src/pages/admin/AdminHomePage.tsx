import { Link } from "react-router-dom";

export function AdminHomePage() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Content admin</h1>
      <p className="mt-2 text-slate-600">
        Manage collections, categories, and exercises.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          className="inline-block rounded-full bg-slate-900 px-5 py-3 font-bold text-white"
          to="/admin/content"
        >
          Collections & categories
        </Link>
        <Link
          className="inline-block rounded-full bg-slate-900 px-5 py-3 font-bold text-white"
          to="/admin/exercises"
        >
          Exercises
        </Link>
      </div>
    </section>
  );
}
