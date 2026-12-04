/**
 * Local demo only: emails a daily report through Zoho Mail using the helper in
 * scripts/zoho-report-demo.mjs. Off unless VITE_REPORT_MAIL_URL is set, and
 * never on in a production build.
 */
import { supabase } from '@/integrations/supabase/client';
import { rpc } from '@/portal/lib/rpc';

const url = import.meta.env.DEV ? (import.meta.env.VITE_REPORT_MAIL_URL as string | undefined) : undefined;

export const reportMailOn = Boolean(url);

export interface MailPerson { name: string; role: string; email: string }

/** Admins and employees (migration 20261203100000_report_mail_people.sql). */
export const fetchMailPeople = () => rpc<MailPerson[]>('report_mail_people');

export const mailReport = async (date: string, to: string[]) => {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(`${url}/report-mail`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
    body: JSON.stringify({ date, to }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? 'The email helper failed.');
};
