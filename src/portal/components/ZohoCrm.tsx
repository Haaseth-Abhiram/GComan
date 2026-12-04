/**
 * Local demo only (/admin/zoho-crm and /portal/crm): view and edit the Zoho CRM, served by
 * scripts/zoho-report-demo.mjs, which allows website admins only.
 */
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Pencil, RefreshCw } from 'lucide-react';
import { ZohoEditDialog, type EditTarget } from './ZohoEditDialog';
import { ZOHO_CRM_KEY, fetchCrm } from '@/portal/lib/zohoCrm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const ZohoCrmPage = () => {
  const { data, error, isFetching, refetch } = useQuery({ queryKey: ZOHO_CRM_KEY, queryFn: fetchCrm, refetchInterval: 60_000, retry: false, refetchOnWindowFocus: false, gcTime: 0 });
  const [editing, setEditing] = useState<EditTarget | null>(null);
  // Inside the admin panel the frame, padding and navigation already exist.
  const inAdmin = useLocation().pathname.startsWith('/admin');
  return (
    <div className={inAdmin ? 'space-y-6' : 'min-h-screen space-y-6 bg-muted/30 p-4 md:p-8'}>
      <Helmet defer={false}>
        <meta name="robots" content="noindex, nofollow" />
        <title>Zoho CRM | Global Chemicals</title>
      </Helmet>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {inAdmin ? <span /> : <Button asChild variant="ghost"><Link to="/portal"><ArrowLeft className="mr-2 h-4 w-4" />Portal</Link></Button>}
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}Refresh
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Zoho CRM</CardTitle>
          <CardDescription>{data ? `${data.company} (${data.orgId}) · up to 50 records each` : 'Loading'}</CardDescription>
        </CardHeader>
        <CardContent>
          {error ? <p role="alert" className="text-sm text-destructive">{(error as Error).message}</p>
            : !data ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              : (
                <Tabs defaultValue="Leads" className="space-y-4">
                  <TabsList>{Object.entries(data.modules).map(([name, rows]) => <TabsTrigger key={name} value={name}>{name} ({rows.length})</TabsTrigger>)}</TabsList>
                  {Object.entries(data.modules).map(([name, rows]) => (
                    <TabsContent key={name} value={name}>
                      {!rows.length ? <p className="py-6 text-center text-sm text-muted-foreground">No records.</p> : (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader><TableRow>{Object.keys(rows[0]).map((f) => <TableHead key={f}>{f.replace(/_/g, ' ')}</TableHead>)}<TableHead className="text-right">Edit</TableHead></TableRow></TableHeader>
                            <TableBody>
                              {rows.map((r, i) => <TableRow key={i}>{Object.entries(r).map(([f, v]) => <TableCell key={f}>{v || '—'}</TableCell>)}
                                <TableCell className="text-right">
                                  <Button variant="ghost" size="icon" aria-label={`Edit ${Object.values(r)[0] || 'record'}`} disabled={!data.records?.[name]?.[i]}
                                    onClick={() => setEditing({ module: name, ...data.records[name][i] })}><Pencil className="h-4 w-4" /></Button>
                                </TableCell>
                              </TableRow>)}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </TabsContent>
                  ))}
                </Tabs>
              )}
        </CardContent>
      </Card>
      <ZohoEditDialog target={editing} onClose={() => setEditing(null)} onSaved={() => void refetch()} />
    </div>
  );
};

export default ZohoCrmPage;
