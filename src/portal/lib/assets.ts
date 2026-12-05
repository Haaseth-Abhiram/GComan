/** Asset Tracker (migrations 20261205090000_asset_tracker.sql, 20261205110000_asset_sharing_defaults.sql). */
import { rpc } from '@/portal/lib/rpc';

export type AssetClass = 'staff' | 'plant' | 'company';
export type AssetCategory = 'laptop' | 'phone' | 'sim' | 'vehicle' | 'tool' | 'machine' | 'tank' | 'forklift' | 'safety' | 'furniture' | 'office' | 'accommodation' | 'subscription' | 'licence' | 'other';
export type AssetStatus = 'available' | 'assigned' | 'in_repair' | 'retired' | 'lost';
export type AssetCondition = 'new' | 'good' | 'fair' | 'poor';
export type AssetAction = 'issue' | 'return' | 'repair' | 'available' | 'retired' | 'lost' | 'serviced';
export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export const CLASS_TEXT: Record<AssetClass, string> = { staff: 'Staff equipment', plant: 'Plant & warehouse', company: 'Company & shared' };
export const CATEGORY_TEXT: Record<AssetCategory, string> = {
  laptop: 'Laptop / computer', phone: 'Phone', sim: 'SIM card', vehicle: 'Car / vehicle', tool: 'Tool', machine: 'Machine',
  tank: 'Tank', forklift: 'Forklift', safety: 'Safety gear', furniture: 'Furniture',
  office: 'Office', accommodation: 'Accommodation', subscription: 'Subscription (AI, software)', licence: 'Licence / permit', other: 'Other',
};
export const STATUS_TEXT: Record<AssetStatus, string> = {
  available: 'Available', assigned: 'Issued', in_repair: 'In repair', retired: 'Retired', lost: 'Lost',
};
export const STATUS_STYLE: Record<AssetStatus, string> = {
  available: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  assigned: 'border-primary/40 bg-primary/10 text-primary',
  in_repair: 'border-amber-300 bg-amber-50 text-amber-800',
  retired: 'border-slate-300 bg-slate-50 text-slate-700',
  lost: 'border-red-300 bg-red-50 text-red-700',
};
/** An item with a quantity stays 'available' in the database; its label follows how many are given out. */
export const statusView = (a: Pick<Asset, 'status' | 'seats' | 'shared_count' | 'sharers'>) => {
  const given = a.sharers?.length ?? a.shared_count ?? 0;
  if (a.status !== 'available' || !a.seats || !given) return { text: STATUS_TEXT[a.status], style: STATUS_STYLE[a.status] };
  return { text: `${given >= a.seats ? 'All issued' : 'Partly issued'} (${given}/${a.seats})`, style: STATUS_STYLE.assigned };
};
export const CONDITION_TEXT: Record<AssetCondition, string> = { new: 'New', good: 'Good', fair: 'Fair', poor: 'Poor' };
export const DUE_TEXT = { warranty: 'Warranty', insurance: 'Insurance', service: 'Service', renewal: 'Renewal' } as const;
export const REQUEST_TEXT: Record<RequestStatus, string> = { pending: 'Waiting', approved: 'Approved', rejected: 'Rejected', cancelled: 'Cancelled' };
export const REQUEST_STYLE: Record<RequestStatus, string> = {
  pending: 'border-amber-300 bg-amber-50 text-amber-800',
  approved: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  rejected: 'border-red-300 bg-red-50 text-red-700',
  cancelled: 'border-slate-300 bg-slate-50 text-slate-700',
};
export const HISTORY_TEXT: Record<string, string> = {
  added: 'Added to the register', changed: 'Details changed', issued: 'Issued', returned: 'Returned', repair: 'Sent for repair',
  available: 'Back in stock', retired: 'Retired', lost: 'Marked lost', serviced: 'Serviced', problem: 'Problem reported',
};

export interface Due { kind: keyof typeof DUE_TEXT; date: string; overdue: boolean }
export interface Asset {
  id: string;
  tag: string;
  name: string;
  class: AssetClass;
  category: AssetCategory;
  serial_no: string | null;
  location: string | null;
  status: AssetStatus;
  condition: AssetCondition;
  holder_id: string | null;
  holder: string | null;
  holder_code: string | null;
  assigned_on: string | null;
  purchase_date: string | null;
  /** Not sent to employees (like supplier and notes). */
  purchase_cost?: number | null;
  supplier?: string | null;
  notes?: string | null;
  warranty_until: string | null;
  insurance_until: string | null;
  service_due: string | null;
  renews_on: string | null;
  /** Number of places on a shared item; null when one person holds it. */
  seats: number | null;
  shared_count: number;
  /** Not sent to employees. */
  sharers?: { id: string; full_name: string; employee_code: string; since: string }[];
  due: Due[];
}
export interface AssetRequest {
  id: string;
  kind: 'item' | 'problem';
  title: string;
  details: string | null;
  status: RequestStatus;
  decision_note: string | null;
  created_at: string;
  decided_at: string | null;
  decided_by: string | null;
  asset_id: string | null;
  asset: string | null;
  employee_id: string;
  employee: string;
}
export interface AssetHistory { id: number; action: string; employee_name: string | null; note: string | null; actor_name: string | null; at: string }
export interface AdminAssets {
  can_edit: boolean;
  can_decide: boolean;
  assets: Asset[];
  requests: AssetRequest[];
  people: { id: string; full_name: string; employee_code: string }[];
}
export interface MyAssets { assets: Asset[]; requests: AssetRequest[] }
export interface AssetInput {
  tag: string; name: string; class: AssetClass; category: AssetCategory; serial_no: string; location: string; condition: AssetCondition;
  purchase_date: string; purchase_cost: string; supplier: string; warranty_until: string; insurance_until: string; service_due: string; renews_on: string; seats: string; notes: string;
}

export const ASSETS_KEY = ['assets'];
export const fetchAdminAssets = () => rpc<AdminAssets>('asset_admin_list');
export const fetchAssetHistory = (id: string) => rpc<AssetHistory[]>('asset_admin_history', { _id: id });
export const saveAsset = (id: string | null, p: AssetInput) => rpc<string>('asset_admin_save', { _id: id, _p: p });
export const assetAction = (id: string, action: AssetAction, p: { employee_id?: string; note?: string; condition?: string; service_due?: string }) =>
  rpc<void>('asset_admin_action', { _id: id, _action: action, _p: p });
export const assetPeople = (id: string, action: 'issue' | 'return', employees: string[], note: string, condition: string) =>
  rpc<void>('asset_admin_people', { _id: id, _action: action, _employees: employees, _note: note, _condition: condition });
export const deleteAsset = (id: string) => rpc<void>('asset_admin_delete', { _id: id });
export const decideRequest = (id: string, approve: boolean, note: string, asset: string | null) =>
  rpc<void>('asset_admin_decide', { _id: id, _approve: approve, _note: note, _asset: asset });
export const fetchMyAssets = () => rpc<MyAssets>('asset_mine');
export const sendAssetRequest = (p: { kind: 'item' | 'problem'; asset_id: string; title: string; details: string }) =>
  rpc<MyAssets>('asset_request', { _p: p });
export const cancelAssetRequest = (id: string) => rpc<MyAssets>('asset_cancel_request', { _id: id });
