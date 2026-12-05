/**
 * Switching between roles. Someone with more than one role chooses which one
 * the screens show. This only changes what is displayed: the database still
 * checks every permission itself.
 */
import { useState } from 'react';
import type { MyAccess, RoleKey } from '@/portal/lib/access';

export type PortalView = 'employee' | 'manager';

const storageKey = (employeeId: string) => `gc:portal-view:${employeeId}`;
const read = (employeeId: string) => {
  try { return localStorage.getItem(storageKey(employeeId)); } catch { return null; }
};
export const saveView = (employeeId: string, view: PortalView) => {
  try { localStorage.setItem(storageKey(employeeId), view); } catch { /* not remembered */ }
};

export const isPortalRole = (key: RoleKey): key is PortalView => key === 'employee' || key === 'manager';

/** The chosen portal role: the remembered one, else Manager before Employee. */
export const currentView = (access: MyAccess, chosen?: PortalView | null): PortalView => {
  const mine = access.roles.map((r) => r.key).filter(isPortalRole);
  const wanted = chosen ?? (access.employee ? read(access.employee.id) : null);
  return mine.find((k) => k === wanted) ?? (mine.includes('manager') ? 'manager' : 'employee');
};

// Personal pages left to the Employee role. Punching in stays in both roles.
const OWN_WORK = ['emp.leave.create', 'emp.reports.create', 'emp.projects.view', 'emp.assets.view', 'proposal.tracker.view'];

/** What the screens may show in one role. */
export const accessForView = (access: MyAccess, view: PortalView): MyAccess => ({
  ...access,
  is_super_admin: false,
  permissions: access.permissions.filter((p) => {
    if (/^(portal|website|settings)\./.test(p)) return false;                 // admin panel role
    if (view === 'employee') return !p.startsWith('team.');                    // my own work
    return !OWN_WORK.includes(p);                                              // my team's work
  }),
});

/** The portal's access for the chosen role. With a single role nothing changes. */
export const useRoleView = (access: MyAccess | null) => {
  const [chosen, setChosen] = useState<PortalView | null>(null);
  if (!access || access.roles.length < 2) return { access, view: null, setView: setChosen };
  const view = currentView(access, chosen);
  const setView = (next: PortalView) => {
    if (access.employee) saveView(access.employee.id, next);
    setChosen(next);
  };
  return { access: accessForView(access, view), view, setView };
};
