import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import type { MyAccess, RoleKey } from '@/portal/lib/access';
import { isPortalRole, saveView } from '@/portal/lib/roleView';
import { RoleSwitcher } from '@/portal/components/RoleSwitcher';

/** Right side of the admin and HR top bar: change role, open your own portal, sign out. */
export const AdminAccountControls = ({ access }: { access: MyAccess | undefined }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const employee = access?.employee;
  const canSwitch = !!employee && access.roles.length > 1;
  const current = access?.roles.find((r) => !isPortalRole(r.key));
  const switchRole = (role: RoleKey) => {
    if (!isPortalRole(role)) return navigate(role === 'hr' ? '/admin/employee-portal' : '/admin');
    saveView(employee!.id, role);
    navigate('/portal');
  };
  return (
    <div className="ml-auto flex min-w-0 items-center gap-2">
      <span className="hidden max-w-[14rem] truncate text-sm text-muted-foreground lg:inline">{employee?.full_name ?? access?.account?.full_name ?? user?.email}</span>
      {canSwitch ? (
        <RoleSwitcher plain roles={access.roles} current={current?.key ?? access.roles[0].key} onPick={switchRole} />
      ) : employee && (
        <Button asChild variant="outline" size="sm">
          <Link to="/portal"><UserRound className="mr-2 h-4 w-4" aria-hidden="true" />My Portal</Link>
        </Button>
      )}
      <Button variant="outline" size="sm" className="shrink-0 gap-2" onClick={() => void signOut()} aria-label="Logout">
        <LogOut className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Logout</span>
      </Button>
    </div>
  );
};
