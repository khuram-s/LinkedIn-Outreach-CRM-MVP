import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,_#effcf5_0%,_#f8fafc_55%,_#ffffff_100%)] px-4">
      <div className="grid max-w-5xl gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="hidden lg:block">
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-700">LinkedIn Outreach CRM</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight text-zinc-950">
            Your daily execution dashboard for follow-ups, warm leads, and replies.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
            Built for SDRs, recruiters, founders, consultants, and anyone juggling hundreds of prospects
            across multiple LinkedIn profiles.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
