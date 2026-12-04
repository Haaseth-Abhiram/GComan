/** Top bar of the admin panel: menu button, page title, your role, portal link and sign-out. */
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, UserRound } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import type { MyAccess, RoleKey } from '@/portal/lib/access';
import { isPortalRole, saveView } from '@/portal/lib/roleView';
import { RoleSwitcher } from '@/portal/components/RoleSwitcher';
import { RoleChip } from '@/portal/theme/ui';

// First match wins, so more specific paths come first.
const PAGES: [path: string, section: string, title: string][] = [
  ['/admin/contacts', 'Lead Management', 'Contact Forms'],
  ['/admin/jobs', 'Lead Management', 'Job Applications'],
  ['/admin/resumes', 'Lead Management', 'Resume Folders'],
  ['/admin/downloads', 'Lead Management', 'Download Leads'],
  ['/admin/newsletter', 'Lead Management', 'Newsletter'],
  ['/admin/search-console', 'Lead Management', 'Search Console'],
  ['/admin/ar-indexing', 'Lead Management', 'Index Coverage'],
  ['/admin/seo-languages', 'Lead Management', 'AR vs EN SEO'],
  ['/admin/proposal-tracker', 'Proposal Tracker', 'Proposal Tracker'],
  ['/admin/employee-portal', 'HR Portal', 'Dashboard'],
  ['/admin/employees', 'HR Portal', 'Employee Master'],
  ['/admin/attendance', 'HR Portal', 'Attendance'],
  ['/admin/leave', 'HR Portal', 'Leave Requests'],
  ['/admin/time-off', 'HR Portal', 'Leave'],
  ['/admin/reports', 'HR Portal', 'Daily Reports'],
  ['/admin/projects', 'Sales', 'Projects'],
  ['/admin/notifications', 'HR Portal', 'Notification Management'],
  ['/admin/alerts', 'HR Portal', 'Notifications'],
  ['/admin/settings', 'Administration', 'Settings'],
];

export const AdminTopbar = ({ access }: { access: MyAccess | undefined }) => {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  const [, section, title] = PAGES.find(([p]) => pathname.startsWith(p)) ?? ['', 'Overview', 'Dashboard'];
  const name = access?.employee?.full_name ?? user?.email ?? '';
  const navigate = useNavigate();
  // Employees with more than one role can jump to a portal role from here.
  const canSwitch = !!access?.employee && access.roles.length > 1;
  const switchRole = (role: RoleKey) => {
    if (!isPortalRole(role)) return;   // already in the admin panel
    saveView(access!.employee!.id, role);
    navigate('/portal');
  };
  const adminRole = access?.roles.find((r) => !isPortalRole(r.key));
  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="flex h-14 items-center gap-3 px-4">
        <SidebarTrigger className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="hidden text-xs text-muted-foreground sm:block">Admin / {section}</p>
          <p className="truncate text-base font-semibold leading-tight">{title}</p>
        </div>
        {canSwitch ? <RoleSwitcher roles={access!.roles} current={adminRole?.key ?? access!.roles[0].key} onPick={switchRole} />
          : access?.roles[0] && <span className="hidden sm:inline-flex"><RoleChip role={access.roles[0]} /></span>}
        <span className="hidden max-w-[14rem] truncate text-sm font-medium lg:inline">{name}</span>
        {access?.employee && (
          <Button asChild variant="outline" size="sm" className="hidden shrink-0 md:inline-flex">
            <Link to="/portal"><UserRound className="mr-2 h-4 w-4" aria-hidden="true" />My portal</Link>
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={() => void signOut()} aria-label="Sign out" title="Sign out" className="shrink-0">
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
};
