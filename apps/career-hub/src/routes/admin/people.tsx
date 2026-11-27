import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { EmptyState } from '../../components/PageBits';
import { Shimmer } from '../../components/motion';
import { peopleQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';

export const Route = createFileRoute('/admin/people')({ component: People });

const TABS = [['subscribers', 'Subscribers', Mail], ['messages', 'Contact messages', MessageSquare], ['users', 'Accounts', Users]] as const;

function People() {
  const { data } = useQuery(peopleQuery);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('subscribers');
  const [q, setQ] = useState('');
  const m = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase());
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-bold tracking-tight">Users & Subscribers</h1><p className="text-sm text-muted-foreground">Newsletter list, contact form messages and admin-portal accounts.</p></div>
      <div className="flex flex-wrap gap-2">
        <div className="flex rounded-xl border border-[#232329] bg-[#0E0E11] p-1">
          {TABS.map(([k, l, I]) => <button key={k} onClick={() => setTab(k)} className={cn('relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm', tab === k ? 'text-primary-foreground' : 'text-muted-foreground')}>{tab === k && <motion.span layoutId="people-tab" className="absolute inset-0 rounded-lg bg-primary" />}<I className="relative h-4 w-4" /><span className="relative">{l}</span></button>)}
        </div>
        <div className="flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#232329] bg-[#0E0E11] px-3"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" className="flex-1 bg-transparent text-sm outline-none" /></div>
      </div>
      {!data ? <Shimmer className="h-64" /> : (
        <div className="overflow-hidden rounded-2xl border border-[#232329] bg-[#0E0E11]">
          {tab === 'subscribers' && (data.subscribers.filter(s => m(s.email)).map(s => <Row key={s.id} a={s.email} b={`Subscribed ${fmtDate(s.at, true)}`} />))}
          {tab === 'messages' && data.messages.filter(x => m(`${x.name} ${x.email} ${x.subject} ${x.message}`)).map(x => <Row key={x.id} a={`${x.subject} — ${x.name}`} b={`${x.email} · ${fmtDate(x.at, true)}`} body={x.message} />)}
          {tab === 'users' && data.users.filter(u => m(`${u.name} ${u.email}`)).map(u => <Row key={u.id} a={u.name} b={`${u.email}${data.admins.some(a => a.email === u.email.toLowerCase()) ? ' · Admin' : ''}`} />)}
          {!(tab === 'subscribers' ? data.subscribers : tab === 'messages' ? data.messages : data.users).length && <div className="p-4"><EmptyState title="Nothing yet" text="Entries will appear here." /></div>}
        </div>
      )}
    </div>
  );
}

function Row({ a, b, body }: { a: string; b: string; body?: string }) {
  return <div className="border-b border-[#232329] px-5 py-3 last:border-0 hover:bg-white/[0.02]"><p className="text-sm font-medium">{a}</p><p className="text-xs text-muted-foreground">{b}</p>{body && <p className="mt-1 line-clamp-3 text-sm text-foreground/80">{body}</p>}</div>;
}
