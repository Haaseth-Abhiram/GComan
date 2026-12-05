/**
 * Settings → Users & Roles → Add user: a login for someone who works in the
 * admin dashboard (Super Admin, Admin, HR). Employees are added in Employee Master.
 */
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Crown, Loader2, RefreshCw, UserPlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { generatePassword, isValidPassword, PASSWORD_RULE } from '@/portal/lib/access';
import { RBAC_KEY, addDashboardUser, type RbacOverview } from '@/portal/lib/rbac';

const label = 'block text-[11px] font-bold uppercase tracking-wide text-muted-foreground';
const ROLES = ['super_admin', 'admin', 'hr'];

export const AddUser = ({ ov, onClose }: { ov: RbacOverview; onClose: () => void }) => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(generatePassword);
  const [roles, setRoles] = useState<string[]>(['hr']);
  const [added, setAdded] = useState(false);

  const save = useMutation({
    mutationFn: () => addDashboardUser({ full_name: name.trim(), email: email.trim().toLowerCase(), password, roles }),
    onSuccess: () => { setAdded(true); void qc.invalidateQueries({ queryKey: RBAC_KEY }); },
    onError: (e: Error) => toast({ title: 'Could not add the user', description: e.message, variant: 'destructive' }),
  });
  const toggle = (key: string) => setRoles((r) => (r.includes(key) ? r.filter((x) => x !== key) : [...r, key]));

  return (
    <div className="border-b border-border" role="region" aria-label="Add user">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/25">
          <UserPlus className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-[15px] font-bold text-foreground">Add user</h3>
          <p className="text-xs text-muted-foreground">For people who work in the admin dashboard (Admin, HR). Employees are added in Employee Master.</p>
        </div>
      </div>

      {added ? (
        <div className="space-y-3 px-5 py-4">
          <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
            {name.trim()} was added. Give them these sign-in details now; the password is not shown again and no email is sent.
          </p>
          <p className="text-sm">Email: <span className="font-mono">{email.trim().toLowerCase()}</span><br />Temporary password: <span className="font-mono">{password}</span></p>
          <Button size="sm" onClick={onClose}>Done</Button>
        </div>
      ) : (
        <form className="space-y-4 px-5 py-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="au-name" className={label}>Full name</label>
              <Input id="au-name" required autoFocus maxLength={120} autoComplete="off" placeholder="e.g. Priya Sharma" value={name} onChange={(e) => setName(e.target.value)} />
              <p className="text-xs text-muted-foreground">HR needs their own real email. Super Admin and Admin may use any email.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="au-email" className={label}>Sign-in email</label>
              <Input id="au-email" type="email" required maxLength={254} autoComplete="off" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="au-password" className={label}>Temporary password</label>
            <div className="flex gap-2">
              <Input id="au-password" required autoComplete="off" spellCheck={false} maxLength={72} className="font-mono" value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button type="button" variant="outline" size="icon" className="shrink-0" aria-label="Make a new password" title="Make a new password" onClick={() => setPassword(generatePassword())}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            {!isValidPassword(password) && <p className="text-xs text-destructive">Use {PASSWORD_RULE}.</p>}
          </div>
          <div className="space-y-2">
            <p className={label}>Roles (choose one or more)</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Roles">
              {ROLES.filter((key) => ov.roles.some((r) => r.key === key)).map((key) => {
                // Super Admin and Admin can only be given by a Super Admin (the database checks too).
                const locked = key !== 'hr' && !ov.is_super_admin;
                const on = roles.includes(key);
                return (
                  <button key={key} type="button" role="checkbox" aria-checked={on} disabled={locked || save.isPending}
                    title={locked ? 'Only a Super Admin can give this role.' : undefined} onClick={() => toggle(key)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed ${on
                      ? 'border-transparent bg-secondary text-white shadow-sm'
                      : 'border-border bg-muted/50 text-muted-foreground hover:border-secondary/30 hover:bg-secondary/10 hover:text-secondary disabled:opacity-45'}`}>
                    {key === 'super_admin' && <Crown className="h-3 w-3" aria-hidden="true" />}
                    {ov.roles.find((r) => r.key === key)?.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={save.isPending || !name.trim() || !email.trim() || !roles.length || !isValidPassword(password)}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />}Add user
            </Button>
            <Button type="button" variant="outline" disabled={save.isPending} onClick={onClose}><X className="mr-2 h-4 w-4" aria-hidden="true" />Cancel</Button>
          </div>
        </form>
      )}
    </div>
  );
};
