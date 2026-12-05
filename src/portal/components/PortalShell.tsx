/**
 * Frame of the Employee Portal: light sidebar (a drawer on phones) and a top bar
 * with the page title, punch status, role and sign-out.
 */
import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell, Boxes, CalendarClock, CalendarDays, ClipboardList, Clock, ExternalLink, FolderKanban, Home, Loader2, LogIn, LogOut, Menu, NotebookPen, ShieldCheck, User, X,
  type LucideIcon,
} from 'lucide-react';
import { can, type MyAccess, type MyEmployee, type RoleKey } from '@/portal/lib/access';
import type { PortalView } from '@/portal/lib/roleView';
import { RoleSwitcher } from '@/portal/components/RoleSwitcher';
import { fmtTime } from '@/portal/lib/attendance';
import { useAttendanceMe, usePunch } from '@/portal/components/Attendance';
import { UrgentBanner, useNotices } from '@/portal/components/Notifications';
import { DatabaseNotice } from '@/portal/components/DatabaseNotice';
import { RoleChip } from '@/portal/theme/ui';
import { usePortalTheme } from '@/portal/theme/usePortalTheme';
import { Button } from '@/components/ui/button';
import icon from '@/assets/gc-icon.webp';

interface Item { to: string; label: string; icon: LucideIcon; show: boolean }

/** The left menu. In the Manager role it lists the team's pages only. */
const sectionsFor = (access: MyAccess, view: PortalView | null): { label: string; items: Item[] }[] => [
  { label: 'Overview', items: [{ to: '/portal', label: 'Dashboard', icon: Home, show: true }] },
  view === 'manager' ? {
    label: 'My team',
    items: [
      { to: '/portal/leave', label: 'Team leave', icon: CalendarDays, show: can(access, 'team.leave.view') },
      { to: '/portal/reports', label: 'Team reports', icon: NotebookPen, show: can(access, 'team.reports.view') },
      { to: '/portal/notifications', label: 'Notifications', icon: Bell, show: true },
    ],
  } : {
    label: 'My work',
    items: [
      { to: '/portal/projects', label: 'My projects', icon: FolderKanban, show: can(access, 'emp.projects.view') },
      { to: '/portal/assets', label: 'My assets', icon: Boxes, show: can(access, 'emp.assets.view') },
      { to: '/portal/attendance', label: 'Attendance', icon: CalendarClock, show: can(access, 'emp.attendance.create') },
      { to: '/portal/reports', label: 'Daily report', icon: NotebookPen, show: can(access, 'emp.reports.create') || can(access, 'team.reports.view') },
      { to: '/portal/leave', label: 'Leave', icon: CalendarDays, show: can(access, 'emp.leave.create') || can(access, 'team.leave.view') },
      { to: '/portal/notifications', label: 'Notifications', icon: Bell, show: true },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/portal/profile', label: 'My profile', icon: User, show: true },
      { to: '/', label: 'Back to website', icon: ExternalLink, show: true },
    ],
  },
  // With a role dropdown that offers the admin panel, the menu doesn't repeat it.
  { label: 'Admin', items: [
    { to: '/admin', label: 'Admin panel', icon: ShieldCheck, show: !!access.admin_pages && !(view && access.roles.some((r) => r.area === 'admin')) },
    // Local demo only: set by scripts/zoho-report-demo.mjs.
    { to: '/portal/crm', label: 'Zoho CRM', icon: ClipboardList, show: import.meta.env.DEV && !!import.meta.env.VITE_ZOHO_CRM_URL && access.is_super_admin },
  ] },
];

/** "In since …" and the punch button in the top bar. */
const PunchControls = () => {
  const { data: me } = useAttendanceMe();
  const punch = usePunch();
  if (!me) return null;
  const open = me.open_session;
  return (
    <>
      {open && (
        <span className="hidden h-9 shrink-0 items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 xl:inline-flex">
          <Clock className="h-4 w-4" aria-hidden="true" />In since {fmtTime(open.punch_in_at)}
        </span>
      )}
      <Button
        size="sm"
        disabled={punch.isPending}
        onClick={() => punch.mutate(open ? 'out' : 'in')}
        aria-label={open ? 'Punch out' : 'Punch in'}
        className="shrink-0 gap-2"
      >
        {punch.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          : open ? <LogOut className="h-4 w-4" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
        <span className="hidden sm:inline">{open ? 'Punch out' : 'Punch in'}</span>
      </Button>
    </>
  );
};

export const PortalShell = ({ access, employee, signOut, view, onSwitchRole, children }: {
  access: MyAccess; employee: MyEmployee; signOut: () => Promise<void>; children: ReactNode;
  view: PortalView | null; onSwitchRole: (role: RoleKey) => void;
}) => {
  usePortalTheme();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const sections = sectionsFor(access, view)
    .map((s) => ({ ...s, items: s.items.filter((i) => i.show) }))
    .filter((s) => s.items.length);
  const isActive = (to: string) => (to === '/portal' || to === '/' ? pathname === to || pathname === `${to}/` : pathname.startsWith(to));
  const unread = useNotices().data?.unread ?? 0;
  const section = sections.find((s) => s.items.some((i) => isActive(i.to)));
  const current = section?.items.find((i) => isActive(i.to));

  return (
    <div className="flex min-h-screen bg-muted/30">
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform duration-300 motion-reduce:transition-none lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="flex items-center gap-3 border-b border-border/50 p-4">
          <Link to="/portal" className="flex flex-1 items-center gap-3" aria-label="Employee Portal home">
            <img src={icon} alt="" width={32} height={32} className="h-8 w-8" />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold">Global Chemicals</span>
              <span className="text-xs text-muted-foreground">Employee Portal</span>
            </span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent lg:hidden">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="Employee Portal">
          <div className="flex flex-col gap-4">
            {sections.map((s) => (
              <div key={s.label}>
                <p className="px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <ul className="mt-2 flex flex-col gap-1">
                  {s.items.map((i) => (
                    <li key={i.to}>
                      <NavLink
                        to={i.to}
                        end={i.to === '/portal' || i.to === '/'}
                        onClick={() => setOpen(false)}
                        className={({ isActive: on }) => `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${on
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`}
                      >
                        <i.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{i.label}</span>
                        {i.to === '/portal/notifications' && unread > 0 && (
                          <span className="ml-auto rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">{unread > 99 ? '99+' : unread}</span>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="border-t border-border/50 p-3">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {(employee.full_name[0] ?? 'E').toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold leading-tight">{employee.full_name}</span>
              <span className="block truncate font-mono text-[11px] leading-tight text-muted-foreground">{employee.employee_code}</span>
            </span>
            <button type="button" onClick={() => void signOut()} title="Sign out" aria-label="Sign out" className="rounded-md p-2 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b bg-background">
          <div className="flex h-14 items-center gap-3 px-4">
            <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open menu" className="shrink-0 lg:hidden">
              <Menu className="h-5 w-5" aria-hidden="true" />
            </Button>
            <div className="min-w-0 flex-1">
              <p className="hidden text-xs text-muted-foreground sm:block">Employee Portal{section ? ` / ${section.label}` : ''}</p>
              <p className="truncate text-base font-semibold leading-tight">{current?.label ?? 'Employee Portal'}</p>
            </div>
            <Button asChild variant="ghost" size="icon" className="relative shrink-0">
              <Link to="/portal/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unread > 0 && <span className="absolute -right-1 -top-1 min-w-[1.25rem] rounded-full bg-destructive px-1 text-center text-[11px] font-bold leading-5 text-destructive-foreground">{unread > 99 ? '99+' : unread}</span>}
              </Link>
            </Button>
            {can(access, 'emp.attendance.create') && <PunchControls />}
            {/* Two or more roles: a switcher. One role: its chip. */}
            {view ? <RoleSwitcher roles={access.roles} current={view} onPick={onSwitchRole} />
              : access.roles[0] && <span className="hidden md:inline-flex"><RoleChip role={access.roles[0]} /></span>}
            <Button variant="outline" size="sm" className="shrink-0 gap-2" onClick={() => void signOut()} aria-label="Logout">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>
        <main id="main-content" className="min-w-0 flex-1 p-3 md:p-4">
          <div className="w-full"><DatabaseNotice />{/* The inbox lists urgent ones itself. */}{pathname !== '/portal/notifications' && <UrgentBanner />}{children}</div>
        </main>
      </div>
    </div>
  );
};
