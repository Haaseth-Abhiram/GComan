import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { safeImport } from '@/lib/lazyRetry';

/**
 * The signed-in person's own area, for the website menu: HR Portal or Employee
 * Portal. Null for visitors and for website admins (they have the Admin link).
 */
export const usePortalLink = () => {
  const { user } = useAuth();
  const [link, setLink] = useState<{ to: string; label: string } | null>(null);

  useEffect(() => {
    setLink(null);
    if (!user) return;
    let active = true;
    // Imported on demand, like useUserRole, so visitors never download the SDK.
    safeImport(() => import('@/portal/lib/access'))
      .then(({ destinationForUser }) => destinationForUser(user.id))
      .then((dest) => {
        if (!active) return;
        if (dest === '/portal') setLink({ to: dest, label: 'My Portal' });
        if (dest === '/admin/employee-portal') setLink({ to: dest, label: 'HR Portal' });
      })
      .catch((e) => console.error('Error finding your portal:', e));
    return () => { active = false; };
  }, [user]);

  return link;
};
