/** Zoho CRM data (website admins only): api/crm on Vercel, scripts/zoho-report-demo.mjs locally. On only when VITE_ZOHO_CRM_URL is set. */
import { supabase } from '@/integrations/supabase/client';

export interface CrmLead { id: string; name: string; company: string; email: string; phone: string; status: string }
export interface CrmRecord { id: string; values: Record<string, string> }
export interface CrmData { company: string; orgId: string; modules: Record<string, Record<string, string>[]>; records: Record<string, CrmRecord[]>; leads: CrmLead[] }

export const zohoCrmOn = !!import.meta.env.VITE_ZOHO_CRM_URL;
export const ZOHO_CRM_KEY = ['portal', 'zoho-crm'];

const call = async (path: string, body?: unknown) => {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Please sign in to the portal first.');
  const res = await fetch(`${import.meta.env.VITE_ZOHO_CRM_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${data.session.access_token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? 'Could not reach the CRM.');
  return json;
};

export const fetchCrm = (): Promise<CrmData> => call('');

// Same list as DEAL_STAGES in scripts/lib/zoho-crm-read.mjs.
export const DEAL_STAGES = ['Qualification', 'Needs Analysis', 'Value Proposition', 'Proposal/Price Quote', 'Negotiation/Review', 'Closed Won', 'Closed Lost'];
export interface DealInput { leadId: string; dealName: string; closingDate: string; stage: string; amount: number | null }
export const convertLead = (deal: DealInput): Promise<void> => call('/convert', deal);

// Same lists as EDITABLE in scripts/lib/zoho-crm-read.mjs.
export const EDIT_FIELDS: Record<string, string[]> = {
  Leads: ['First_Name', 'Last_Name', 'Company', 'Email', 'Phone', 'Lead_Status'],
  Contacts: ['First_Name', 'Last_Name', 'Email', 'Phone'],
  Deals: ['Deal_Name', 'Stage', 'Amount'],
};
export const updateRecord = (module: string, id: string, changes: Record<string, string>): Promise<void> => call('/update', { module, id, changes });

/** One project per lead: the code is made from the lead's Zoho id, and codes are unique. */
export const leadProjectCode = (leadId: string) => `ZL-${leadId.slice(-17)}`;
