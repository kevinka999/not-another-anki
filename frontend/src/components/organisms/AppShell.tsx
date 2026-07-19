import { Link, Outlet } from "react-router-dom";

export function AppShell() {
  return (
    <div className="min-h-dvh pb-[env(safe-area-inset-bottom)]">
      <header className="bg-brand px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            to="/"
            className="text-lg font-black"
          >
            Not Another Anki
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}

export function AdminShell() {
  return (
    <div className="min-h-dvh bg-slate-100">
      <header className="bg-slate-900 p-4 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            to="/admin"
            className="font-bold"
          >
            Content admin
          </Link>
          <Link
            to="/"
            className="text-sm"
          >
            Learner app
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}
