import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { cn } from '@project/components/lib/utils';
import { StatusBadge } from '../../components/DashShell';
import { EmptyState } from '../../components/PageBits';
import { Shimmer } from '../../components/motion';
import { RequestInspector } from '../../components/admin/RequestInspector';
import { Drawer } from '../../components/admin/kit';
import { inboxQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';

const TABS = ['All Requests', 'Pending', 'Clarification Needed', 'Approved', 'Denied'] as const;

export const Route = createFileRoute('/admin/requests')({
  validateSearch: z.object({ q: z.string().optional(), open: z.string().optional() }),
  component: Inbox,
});

function Inbox() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: rows } = useQuery(inboxQuery);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All Requests');
  const [type, setType] = useState('All');
  const [q, setQ] = useState(s.q ?? '');
  const openId = s.open;
  const list = useMemo(() => (rows ?? []).filter(r => (tab === 'All Requests' || r.status === tab) && (type === 'All' || r.type === type) && (!q || `${r.title} ${r.name} ${r.email} ${r.code}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(b.userReplied) - Number(a.userReplied)), [rows, tab, type, q]);
  const count = (t: string) => (rows ?? []).filter(r => r.status === t).length;
  const current = rows?.find(r => r.id === openId) ?? null;
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">User Requests</h1><p className="text-sm text-muted-foreground">Course and internship requests from the public site.</p></div>
      <div className="flex gap-1 overflow-x-auto border-b border-[#232329]">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={cn('relative flex items-center gap-2 whitespace-nowrap px-3 pb-3 pt-1 text-sm', tab === t ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
            {t}{t !== 'All Requests' && <span className={cn('rounded-full px-1.5 font-mono text-[10px]', t === 'Pending' && count(t) ? 'bg-primary text-primary-foreground' : 'bg-white/5')}>{count(t)}</span>}
            {tab === t && <motion.span layoutId="inbox-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-primary shadow-[0_0_10px_hsl(var(--primary))]" />}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#232329] bg-[#0E0E11] px-3 focus-within:border-primary/50"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, topic or code…" className="flex-1 bg-transparent text-sm outline-none" /></div>
        <div className="flex rounded-xl border border-[#232329] bg-[#0E0E11] p-1">{['All', 'Course', 'Internship'].map(t => <button key={t} onClick={() => setType(t)} className={cn('rounded-lg px-3 py-1 text-xs', type === t ? 'bg-white/10 text-foreground' : 'text-muted-foreground')}>{t}</button>)}</div>
      </div>
      {!rows ? <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14" />)}</div> : !list.length ? <EmptyState title="Inbox zero" text="No requests match these filters." /> : (
        <div className="overflow-x-auto rounded-2xl border border-[#232329] bg-[#0E0E11]">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[#232329] text-left">{['Request', 'User', 'Type', 'Requested', 'Category', 'Submitted', 'Status', ''].map(h => <th key={h} className="mono-label px-4 py-3 text-[10px] font-normal">{h}</th>)}</tr></thead>
            <tbody>
              <AnimatePresence initial={false}>
                {list.map((r, i) => (
                  <motion.tr key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: Math.min(i, 15) * 0.02 } }} exit={{ opacity: 0 }}
                    className={cn('border-b border-[#232329] last:border-0 hover:bg-white/[0.02]', r.userReplied && 'bg-primary/[0.04] shadow-[inset_3px_0_0_hsl(var(--primary))]')}>
                    <td className="px-4 py-3 font-mono text-xs text-primary">{r.code}</td>
                    <td className="px-4 py-3"><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></td>
                    <td className="px-4 py-3"><StatusBadge status={r.type} /></td>
                    <td className="max-w-[240px] truncate px-4 py-3">{r.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{fmtDate(r.submittedAt)}</td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1"><StatusBadge status={r.status} />{r.userReplied && <StatusBadge status="User Replied" />}</div></td>
                    <td className="px-4 py-3 text-right"><button onClick={() => navigate({ search: p => ({ ...p, open: r.id }) })} className="btn-press rounded-lg border border-[#232329] px-3 py-1.5 text-xs font-semibold hover:border-primary/50 hover:text-primary">Review</button></td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
      <Drawer open={!!current} onOpenChange={o => !o && navigate({ search: p => ({ ...p, open: undefined }) })} title={current ? `${current.code} · ${current.title}` : ''} description="Inspect, comment and decide.">
        {current && <RequestInspector key={current.id} r={current} />}
      </Drawer>
    </div>
  );
}
