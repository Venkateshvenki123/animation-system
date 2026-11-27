import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Loader2, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Input } from '@project/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@project/components/ui/table';
import { Textarea } from '@project/components/ui/textarea';
import { cn } from '@project/components/lib/utils';
import { decideCourseRequest, setApplicationStatus } from '../../lib/admin.functions';
import { fmtDate } from '../../lib/format';
import { StatusBadge } from '../DashShell';
import { EmptyState } from '../PageBits';

type Req = { id: string; title: string; status: string; message: string; reason: string; requestedAt: string; name: string; email: string };
type App = { id: string; title: string; kind: string; status: string; appliedAt: string; name: string; email: string };
const fmt = (d: string) => (d ? fmtDate(d) : '');

function Toolbar({ q, setQ, filter, setFilter, options }: { q: string; setQ: (v: string) => void; filter: string; setFilter: (v: string) => void; options: string[] }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="search-glow flex h-10 flex-1 items-center gap-2 rounded-xl border bg-card px-3"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" className="flex-1 bg-transparent text-sm outline-none" /></div>
      <Select value={filter} onValueChange={setFilter}><SelectTrigger className="w-44 bg-card"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select>
    </div>
  );
}

export function AdminRequests({ rows }: { rows: Req[] }) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('Pending');
  const [rejecting, setRejecting] = useState<Req | null>(null);
  const [reason, setReason] = useState('');
  const [justApproved, setJustApproved] = useState<string | null>(null);
  const decide = useMutation({
    mutationFn: (v: { id: string; decision: 'Approved' | 'Rejected'; reason?: string }) => decideCourseRequest({ data: v }),
    onSuccess: async (_r, v) => {
      if (v.decision === 'Approved') { setJustApproved(v.id); setTimeout(() => setJustApproved(null), 1600); toast.success('Request approved — learner notified'); }
      else { toast.success('Request rejected — learner notified'); setRejecting(null); setReason(''); }
      await qc.invalidateQueries({ queryKey: ['courseRequests'] });
      await qc.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: e => toast.error(e.message),
  });
  const list = useMemo(() => rows.filter(r => (filter === 'all' || r.status === filter) && (!q || `${r.title} ${r.name} ${r.email}`.toLowerCase().includes(q.toLowerCase()))), [rows, q, filter]);
  const pendingFor = (id: string) => decide.isPending && decide.variables?.id === id;
  return (
    <div>
      <Toolbar q={q} setQ={setQ} filter={filter} setFilter={setFilter} options={['Pending', 'Approved', 'Rejected']} />
      {!list.length ? <EmptyState title="No requests here" text="Course enrollment requests will show up as learners submit them." /> : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {list.map(r => (
              <motion.div key={r.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}
                className={cn('relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-card p-4 transition-colors hover:border-primary/30 md:flex-row md:items-center', justApproved === r.id && 'border-emerald-300')}>
                <AnimatePresence>{justApproved === r.id && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 bg-primary/10 backdrop-blur-[1px]"><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="absolute right-6 top-1/2 -translate-y-1/2 text-primary"><CheckCircle2 className="h-8 w-8" /></motion.div></motion.div>}</AnimatePresence>
                <div className="relative min-w-0 flex-1">
                  <div className="flex items-center gap-2"><p className="truncate font-semibold">{r.title}</p><StatusBadge status={r.status} /></div>
                  <p className="text-xs text-muted-foreground">{r.name} · {r.email} · {fmt(r.requestedAt)}</p>
                  {r.message && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">"{r.message}"</p>}
                  {r.status === 'Rejected' && r.reason && <p className="mt-1 text-xs text-rose-600">Reason: {r.reason}</p>}
                </div>
                {r.status === 'Pending' && (
                  <div className="relative flex gap-2">
                    <Button size="sm" variant="outline" className="btn-press rounded-full text-rose-600" onClick={() => setRejecting(r)}><X className="mr-1 h-4 w-4" />Reject</Button>
                    <Button size="sm" className="btn-press rounded-full bg-primary text-primary-foreground" disabled={pendingFor(r.id)} onClick={() => decide.mutate({ id: r.id, decision: 'Approved' })}>
                      {pendingFor(r.id) ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}Approve
                    </Button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      <Dialog open={!!rejecting} onOpenChange={o => { if (!o) { setRejecting(null); setReason(''); } }}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Reject request</DialogTitle><DialogDescription>{rejecting?.name} — {rejecting?.title}. The learner will see this reason.</DialogDescription></DialogHeader>
          <Textarea rows={4} value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. The course is full for this batch — please reapply next month." autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button variant="destructive" disabled={!reason.trim() || decide.isPending} onClick={() => rejecting && decide.mutate({ id: rejecting.id, decision: 'Rejected', reason: reason.trim() })}>
              {decide.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirm rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const APP_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Rejected'] as const;

export function AdminApplications({ rows }: { rows: App[] }) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(0);
  const set = useMutation({
    mutationFn: (v: { id: string; status: (typeof APP_STATUSES)[number] }) => setApplicationStatus({ data: v }),
    onSuccess: () => { toast.success('Status updated — applicant notified'); return qc.invalidateQueries({ queryKey: ['applications'] }); },
    onError: e => toast.error(e.message),
  });
  const list = useMemo(() => rows.filter(r => (filter === 'all' || r.status === filter) && (!q || `${r.title} ${r.name} ${r.email}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (sortDesc ? b.appliedAt.localeCompare(a.appliedAt) : a.appliedAt.localeCompare(b.appliedAt))), [rows, q, filter, sortDesc]);
  const pages = Math.max(1, Math.ceil(list.length / 15));
  const shown = list.slice(page * 15, page * 15 + 15);
  if (!rows.length) return <EmptyState title="No applications yet" text="Applications to jobs and internships will appear here." />;
  return (
    <div>
      <Toolbar q={q} setQ={v => { setQ(v); setPage(0); }} filter={filter} setFilter={v => { setFilter(v); setPage(0); }} options={[...APP_STATUSES]} />
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Applicant</TableHead><TableHead>Opening</TableHead><TableHead>Type</TableHead><TableHead className="cursor-pointer select-none" onClick={() => setSortDesc(s => !s)}>Applied {sortDesc ? '↓' : '↑'}</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {shown.map((r, i) => {
              const status = set.isPending && set.variables?.id === r.id ? set.variables.status : r.status;
              return (
                <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }} className="border-b transition-colors hover:bg-[#16161B] hover:shadow-[inset_3px_0_0_hsl(var(--primary))]">
                  <TableCell><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></TableCell>
                  <TableCell className="max-w-[240px] truncate">{r.title}</TableCell>
                  <TableCell>{r.kind}</TableCell>
                  <TableCell>{fmt(r.appliedAt)}</TableCell>
                  <TableCell>
                    <Select value={status} onValueChange={v => set.mutate({ id: r.id, status: v as (typeof APP_STATUSES)[number] })}>
                      <SelectTrigger className="h-8 w-40 border-0 bg-transparent p-0 shadow-none"><StatusBadge status={status} /></SelectTrigger>
                      <SelectContent>{APP_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {pages > 1 && <div className="mt-4 flex justify-end gap-2"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button></div>}
    </div>
  );
}
