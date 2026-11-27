import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, Rocket, Rows3 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { fmtDate } from '../../lib/format';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { ApplyDialog } from '../../components/ApplyDialog';
import { CompanyLogo, DeadlineBadge, InternshipCard, ModeBadge } from '../../components/cards';
import { Page, Shimmer } from '../../components/motion';
import { EmptyState, FilterChips, PageHero, SearchBox } from '../../components/PageBits';
import { CATEGORIES } from '../../lib/categories';
import { internshipsQuery } from '../../lib/queries';
import type { Internship } from '../../lib/types';

export const Route = createFileRoute('/_site/internships')({
  validateSearch: z.object({ q: z.string().optional(), category: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Internships — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(internshipsQuery),
  pendingComponent: () => <div className="container mx-auto grid gap-5 px-4 pt-40 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-60" />)}</div>,
  component: InternshipsPage,
});

const stipendValue = (s: string) => Number(s.replace(/[^\d]/g, '')) || 0;

function InternshipsPage() {
  const { data } = useSuspenseQuery(internshipsQuery);
  const applied: string[] = [];
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? '');
  const [mode, setMode] = useState('');
  const [cat, setCat] = useState(search.category ?? 'all');
  const [sort, setSort] = useState('deadline');
  const [target, setTarget] = useState<Internship | null>(null);
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const list = useMemo(() => data
    .filter(i => (!q || `${i.title} ${i.company}`.toLowerCase().includes(q.toLowerCase())) && (!mode || i.workMode === mode) && (cat === 'all' || i.category === cat))
    .sort((a, b) => sort === 'stipend' ? stipendValue(b.stipend) - stipendValue(a.stipend) : sort === 'title' ? a.title.localeCompare(b.title) : (a.deadline || '9').localeCompare(b.deadline || '9')),
  [data, q, mode, cat, sort]);
  return (
    <Page>
      <PageHero eyebrow="Internships" icon={<Rocket className="h-4 w-4" />} title={<>Kickstart with an <span className="text-primary">internship</span></>} subtitle="Hands-on roles with mentorship. Apply before the deadline closes.">
        <SearchBox value={q} onChange={setQ} placeholder="Search internships" />
      </PageHero>
      <div className="container mx-auto px-4">
        <Link to="/request" search={{ type: 'Internship' }} className="group mb-8 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.04] p-4 transition-colors hover:bg-primary/[0.08]">
          <span className="text-sm"><span className="font-semibold text-foreground">Can't find the internship you need?</span> <span className="text-muted-foreground">Request it — no account required.</span></span>
          <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-transform group-hover:translate-x-1">Request internship</span>
        </Link>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <FilterChips options={['Remote', 'Hybrid', 'On-site']} value={mode} onChange={setMode} layoutId="intern-mode" />
          <div className="flex flex-wrap gap-2">
            <div className="flex rounded-full border border-border bg-card p-1">
              {([['grid', LayoutGrid], ['table', Rows3]] as const).map(([v, Icon]) => (
                <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} className={cn('relative grid h-8 w-9 place-items-center rounded-full', view === v ? 'text-primary-foreground' : 'text-muted-foreground')}>
                  {view === v && <motion.span layoutId="intern-view" className="absolute inset-0 rounded-full bg-primary" />}<Icon className="relative h-4 w-4" />
                </button>
              ))}
            </div>
            <Select value={cat} onValueChange={setCat}><SelectTrigger className="w-48 rounded-full border-border bg-card"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All categories</SelectItem>{CATEGORIES.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select>
            <Select value={sort} onValueChange={setSort}><SelectTrigger className="w-44 rounded-full border-border bg-card"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="deadline">Deadline soonest</SelectItem><SelectItem value="stipend">Highest stipend</SelectItem><SelectItem value="title">Title A–Z</SelectItem></SelectContent></Select>
          </div>
        </div>
        <motion.div layout className={cn(view === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'overflow-hidden rounded-2xl border border-border bg-card')}>
          {view === 'table' && <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-4 border-b border-border px-5 py-3 md:grid">{['Internship', 'Duration', 'Stipend', 'Mode', 'Deadline', ''].map(h => <span key={h} className="mono-label text-[10px]">{h}</span>)}</div>}
          <AnimatePresence mode="popLayout">
            {list.map((i, idx) => (
              <motion.div key={i.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(idx, 8) * 0.04 } }} exit={{ opacity: 0, scale: 0.97 }}>
                {view === 'grid' ? <InternshipCard item={i} applied={applied.includes(i.id)} onApply={() => setTarget(i)} /> : (
                  <div className="grid grid-cols-[auto_1fr] items-center gap-3 border-b border-border px-5 py-4 transition-colors last:border-0 hover:bg-[#16161B] md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] md:gap-4">
                    <div className="flex min-w-0 items-center gap-3 max-md:col-span-2"><CompanyLogo name={i.company} className="h-9 w-9" /><div className="min-w-0"><p className="truncate font-semibold">{i.title}</p><p className="truncate text-xs text-muted-foreground">{i.company}</p></div></div>
                    <span className="font-mono text-xs">{i.duration}</span>
                    <span className="font-mono text-xs text-sky-300">{i.stipend || 'Unpaid'}</span>
                    <span><ModeBadge mode={i.workMode} /></span>
                    <span className="flex flex-col gap-1"><span className="font-mono text-xs">{fmtDate(i.deadline)}</span><DeadlineBadge deadline={i.deadline} /></span>
                    <button disabled={applied.includes(i.id)} onClick={() => setTarget(i)} className="btn-press rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground disabled:bg-white/5 disabled:text-muted-foreground">{applied.includes(i.id) ? 'Applied' : 'Apply'}</button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {!list.length && <EmptyState title="No internships match" text="Try changing filters." />}
        </motion.div>
      </div>
      <ApplyDialog target={target && !applied.includes(target.id) ? { kind: 'Internship', id: target.id, title: target.title, company: target.company } : null} onClose={() => setTarget(null)} />
    </Page>
  );
}
