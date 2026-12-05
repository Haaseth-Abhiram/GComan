/** Top-bar dropdown to change role (shown when a person has two or more). */
import { Briefcase, ChevronDown, ShieldCheck, User, UserCog, Users, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { MyAccess, RoleKey } from '@/portal/lib/access';

const LOOK: Record<RoleKey, { icon: LucideIcon; hint: string }> = {
  super_admin: { icon: ShieldCheck, hint: 'Admin panel' },
  admin: { icon: Briefcase, hint: 'Admin panel' },
  hr: { icon: UserCog, hint: 'HR Portal' },
  manager: { icon: Users, hint: 'My team’s work' },
  employee: { icon: User, hint: 'My own work' },
};

export const RoleSwitcher = ({ roles, current, onPick, plain }: {
  roles: MyAccess['roles']; current: RoleKey; onPick: (role: RoleKey) => void;
  /** White button, for the admin bar. */
  plain?: boolean;
}) => {
  const active = roles.find((r) => r.key === current) ?? roles[0];
  const Icon = LOOK[active.key].icon;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={`shrink-0 gap-1.5 font-semibold ${plain ? '' : 'border-secondary/40 bg-secondary/10 text-secondary hover:bg-secondary/20 hover:text-secondary'}`} aria-label={`Role: ${active.name}. Change role`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{active.name}</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={active.key} onValueChange={(v) => v !== active.key && onPick(v as RoleKey)}>
          {roles.map((r) => (
            <DropdownMenuRadioItem key={r.key} value={r.key} className="cursor-pointer py-2">
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{r.name}</span>
                <span className="text-xs text-muted-foreground">{LOOK[r.key].hint}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
