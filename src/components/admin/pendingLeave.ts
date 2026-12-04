/** Leave applications still waiting for a decision, for the sidebar, HR notifications and Leave Requests. */
import { useQuery } from '@tanstack/react-query';
import { fetchAdminLeave, type LeaveRequest } from '@/portal/lib/leave';

/** Checked every minute. Shares its cache with the Leave Requests page. */
export const usePendingLeave = (enabled: boolean) => useQuery({
  queryKey: ['admin', 'leave', 'requests', 'pending', null],
  queryFn: () => fetchAdminLeave('pending', Number(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' }).slice(0, 4))),
  enabled,
  refetchInterval: 60_000,
});

/** Applied within the last 24 hours and not finished yet. */
export const isNewRequest = (r: LeaveRequest) =>
  (r.status === 'manager_review' || r.status === 'admin_review' || r.status === 'manager_final')
  && Date.now() - Date.parse(r.created_at) < 86_400_000;
