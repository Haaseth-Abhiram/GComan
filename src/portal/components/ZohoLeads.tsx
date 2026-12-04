/** Admin → Sales → Projects: leads from Zoho CRM, each assigned to one engineer as a project. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRightLeft, Loader2, RefreshCw, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { fmtDate } from '@/portal/lib/attendance';
import { saveProject, type Project } from '@/portal/lib/projects';
import { ProjectBadge } from '@/portal/components/Projects';
import { ConvertLeadDialog } from '@/portal/components/ConvertLeadDialog';
import { ZOHO_CRM_KEY, fetchCrm, leadProjectCode, type CrmLead } from '@/portal/lib/zohoCrm';

interface Person { id: string; full_name: string; employee_code: string }

// Today in Oman, as YYYY-MM-DD: the earliest deadline that can be chosen.
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' });

const assignLead = (lead: CrmLead, engineer: string, deadline: string) => saveProject(null, {
  code: leadProjectCode(lead.id),
  name: ([lead.name, lead.company].filter(Boolean).join(' · ') || 'Zoho lead').slice(0, 120),
  description: [
    'Lead from Zoho CRM',
    lead.company && `Company: ${lead.company}`,
    lead.email && `Email: ${lead.email}`,
    lead.phone && `Phone: ${lead.phone}`,
    lead.status && `Lead status: ${lead.status}`,
  ].filter(Boolean).join('\n').slice(0, 2000),
  status: 'planning', priority: 'medium', start_date: '', end_date: deadline, manager_id: engineer, members: [engineer],
});

export const ZohoLeads = ({ projects, people, onAssigned }: { projects: Project[]; people: Person[]; onAssigned: () => unknown }) => {
  const { toast } = useToast();
  // Looks for new leads every minute while the page is open.
  const { data, error, isFetching, refetch } = useQuery({ queryKey: ZOHO_CRM_KEY, queryFn: fetchCrm, retry: false, refetchInterval: 60_000, refetchOnWindowFocus: false, gcTime: 0 });
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [due, setDue] = useState<Record<string, string>>({});
  const [converting, setConverting] = useState<CrmLead | null>(null);
  const assign = useMutation({
    mutationFn: (lead: CrmLead) => assignLead(lead, chosen[lead.id], due[lead.id]),
    onSuccess: async () => { await onAssigned(); toast({ title: 'Lead assigned', description: 'The engineer now sees it under My projects.' }); },
    onError: (e: Error) => toast({ title: 'Could not assign the lead', description: e.message, variant: 'destructive' }),
  });
  const project = (lead: CrmLead) => projects.find((p) => p.code === leadProjectCode(lead.id));
  const waiting = data?.leads.filter((l) => !project(l)).length ?? 0;

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="text-base">Leads from Zoho CRM</CardTitle>
          <CardDescription>{data ? `${waiting} waiting for an engineer · newest first, up to 50` : 'Loading leads…'}</CardDescription>
        </div>
        <Button size="sm" variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {error ? <p role="alert" className="text-sm text-destructive">{(error as Error).message}</p>
          : !data ? <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            : !data.leads.length ? <p className="py-4 text-center text-sm text-muted-foreground">No leads in Zoho CRM.</p> : (
              <div className="max-h-96 overflow-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Lead</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead><TableHead>Engineer and deadline</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {data.leads.map((l) => {
                      const p = project(l);
                      return (
                        <TableRow key={l.id}>
                          <TableCell><div className="font-medium">{l.name || '—'}</div><div className="text-xs text-muted-foreground">{l.company}</div></TableCell>
                          <TableCell><div>{l.email || '—'}</div><div className="text-xs text-muted-foreground">{l.phone}</div></TableCell>
                          <TableCell>{l.status || '—'}</TableCell>
                          <TableCell>
                            {p ? (
                              <div className="flex flex-wrap items-center gap-3">
                                <span><span className="block">{p.manager ?? 'No engineer'}</span>
                                  <span className={`block text-xs ${p.overdue ? 'font-semibold text-red-600' : 'text-muted-foreground'}`}>{p.end_date ? `Due ${fmtDate(p.end_date)}` : 'No deadline'}</span></span>
                                <ProjectBadge status={p.status} />
                                <Button asChild size="sm" variant="outline"><Link to={`/admin/projects/${p.id}`}>Open</Link></Button>
                                {p.status === 'completed' && <Button size="sm" className="bg-emerald-600 text-white shadow hover:bg-emerald-700" onClick={() => setConverting(l)}><ArrowRightLeft className="mr-2 h-4 w-4" />Convert to deal</Button>}</div>
                            ) : !people.length ? <span className="text-sm text-muted-foreground">No employees yet</span> : (
                              <div className="flex flex-wrap items-center gap-2">
                                <Select value={chosen[l.id] ?? ''} onValueChange={(v) => setChosen((c) => ({ ...c, [l.id]: v }))}>
                                  <SelectTrigger className="w-48" aria-label={`Engineer for ${l.name}`}><SelectValue placeholder="Choose engineer" /></SelectTrigger>
                                  <SelectContent>{people.map((m) => <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>)}</SelectContent>
                                </Select>
                                <Input type="date" className="w-40" min={today()} aria-label={`Deadline for ${l.name}`} value={due[l.id] ?? ''} onChange={(e) => setDue((d) => ({ ...d, [l.id]: e.target.value }))} />
                                <Button size="sm" disabled={!chosen[l.id] || !due[l.id] || assign.isPending} onClick={() => assign.mutate(l)}>
                                  <UserPlus className="mr-2 h-4 w-4" />Assign
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
      </CardContent>
      <ConvertLeadDialog lead={converting} onClose={() => setConverting(null)} onConverted={() => void refetch()} />
    </Card>
  );
};
