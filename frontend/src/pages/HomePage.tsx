import { HealthStatus } from "../components/HealthStatus";

/**
 * M1 foundation landing page. Deliberately minimal: describes the product
 * and proves backend connectivity. Auth, recruiters, campaigns, and other
 * feature pages arrive in their own milestones (M2+) — nothing here is a
 * placeholder for implemented functionality.
 */
export function HomePage() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">
          Recruiter outreach, responsibly automated
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          MailPilot AI helps you run structured, scheduled outreach from your
          own Gmail account — with reusable templates, your CV attached, and
          honest tracking of sent, failed, bounced, and replied mail.
        </p>
      </section>

      <HealthStatus />

      <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
        <h2 className="text-base font-semibold">Coming in later milestones</h2>
        <p className="mt-2 text-sm text-slate-600">
          Account sign-in, Gmail connection, recruiter import, templates,
          resumes, and campaigns are built milestone by milestone (M2 onward).
          This page intentionally offers none of them yet.
        </p>
      </section>
    </div>
  );
}
