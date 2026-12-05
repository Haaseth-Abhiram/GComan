/** Shared pieces of the signed-in area's design: full screens, banner, number cards, role chips. */
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, type LucideIcon } from 'lucide-react';
import { usePortalTheme } from './usePortalTheme';

/** Soft brand-tinted background (as on the sign-in page), content centred. */
export const FullScreen = ({ children }: { children: ReactNode }) => {
  usePortalTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-background p-4 sm:p-8">
      <div className="w-full">{children}</div>
    </div>
  );
};

export const LoadingScreen = ({ label = 'Loading…' }: { label?: string }) => (
  <FullScreen>
    <div className="text-center" role="status">
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" aria-hidden="true" />
      <p className="mt-4 text-muted-foreground">{label}</p>
    </div>
  </FullScreen>
);

/** Blue panel with the heading at the top of a dashboard. */
export const Hero = ({ eyebrow, title, subtitle, children }: {
  eyebrow?: ReactNode; title: ReactNode; subtitle?: ReactNode; children?: ReactNode;
}) => useLocation().pathname.startsWith('/admin') ? (
  // Admin panel: a plain heading, like the Lead Management pages.
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div className="min-w-0">
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
    {children}
  </div>
) : (
  <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl bg-gradient-to-br from-secondary to-[hsl(220_65%_46%)] p-5 text-secondary-foreground shadow-md sm:p-6">
    <div className="min-w-0">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-white/85">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const ACCENTS = {
  orange: 'bg-amber-500/10 text-amber-600',
  navy: 'bg-blue-500/10 text-blue-600',
  green: 'bg-green-500/10 text-green-600',
  violet: 'bg-purple-500/10 text-purple-600',
} as const;

export const KpiCard = ({ icon: Icon, label, value, hint, accent = 'navy', to }: {
  icon: LucideIcon; label: string; value: ReactNode; hint?: ReactNode; accent?: keyof typeof ACCENTS; to?: string;
}) => {
  const body = (
    <div className="flex h-full items-start gap-4 rounded-lg border bg-card p-5 text-card-foreground shadow-sm transition-shadow group-hover:shadow-md">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${ACCENTS[accent]}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-muted-foreground">{label}</span>
        <span className="block truncate text-2xl font-bold">{value}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </div>
  );
  return to ? <Link to={to} className="group block rounded-lg">{body}</Link> : body;
};

const ROLE_STYLE: Record<string, string> = {
  super_admin: 'bg-secondary text-secondary-foreground ring-white/60',
  admin: 'bg-orange-50 text-orange-800 ring-orange-600/30',
  hr: 'bg-emerald-50 text-emerald-800 ring-emerald-600/30',
  manager: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  employee: 'bg-slate-100 text-slate-800 ring-slate-500/20',
};

/** A role as a coloured chip. */
export const RoleChip = ({ role }: { role: { key: string; name: string } }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${ROLE_STYLE[role.key] ?? ROLE_STYLE.employee}`}>
    {role.name}
  </span>
);
