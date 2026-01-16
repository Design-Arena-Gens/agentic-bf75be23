import Link from "next/link";
import type { Session } from "next-auth";
import { navigationForRole } from "@/lib/navigation";
import { ROLE_LABELS } from "@/lib/permissions";
import { SignOutButton } from "@/components/auth/sign-out-button";

type Props = {
  session: Session;
  children: React.ReactNode;
};

export function AppShell({ session, children }: Props) {
  const navItems = navigationForRole(session.user.role);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 border-r border-slate-200 bg-white/80 p-6 lg:block">
        <div className="space-y-8">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">
              Agentlik platformasi
            </h1>
            <p className="text-sm text-slate-500">
              {session.user.firstName} {session.user.lastName}
            </p>
            <p className="text-xs text-slate-400">
              {ROLE_LABELS[session.user.role]}
            </p>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white/70 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {ROLE_LABELS[session.user.role]}
            </h2>
            <p className="text-sm text-slate-500">
              {session.user.firstName} {session.user.lastName} ({session.user.login})
            </p>
          </div>
          <SignOutButton />
        </header>
        <main className="flex-1 overflow-y-auto bg-slate-50 p-6">{children}</main>
      </div>
    </div>
  );
}

