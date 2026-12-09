import { Link, Outlet } from "react-router-dom";

/**
 * Shared application shell (M1 foundation): responsive header with brand +
 * primary navigation, centered content column, and a footer note. Pages
 * render into <Outlet/>; feature navigation is added by later milestones.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="text-lg font-semibold tracking-tight text-blue-700">
            MailPilot AI
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
            <Link to="/" className="text-slate-600 hover:text-slate-900">
              Home
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-5xl px-4 py-3 text-xs text-slate-500 sm:px-6">
          MailPilot AI — recruiter outreach, responsibly automated.
        </div>
      </footer>
    </div>
  );
}
