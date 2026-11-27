import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Rocket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { ApplyDialog } from '../../components/ApplyDialog';
import { InternshipCard } from '../../components/cards';
import { Page, Shimmer } from '../../components/motion';
import { EmptyState, FilterChips, PageHero, SearchBox } from '../../components/PageBits';
import { CATEGORIES } from '../../lib/categories';
import { appliedQuery, internshipsQuery } from '../../lib/queries';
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
  const { data: applied = [] } = useQuery(appliedQuery);
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? '');
  const [mode, setMode] = useState('');
  const [cat, setCat] = useState(search.category ?? 'all');
  const [sort, setSort] = useState('deadline');
  const [target, setTarget] = useState<Internship | null>(null);
  const list = useMemo(() => data
    .filter(i => (!q || `${i.title} ${i.company}`.toLowerCase().includes(q.toLowerCase())) && (!mode || i.workMode === mode) && (cat === 'all' || i.category === cat))
    .sort((a, b) => sort === 'stipend' ? stipendValue(b.stipend) - stipendValue(a.stipend) : sort === 'title' ? a.title.localeCompare(b.title) : (a.deadline || '9').localeCompare(b.deadline || '9')),
  [data, q, mode, cat, sort]);
  return (
    <Page>
      <PageHero eyebrow="Internships" icon={<Rocket className="h-4 w-4" />} tone="from-emerald-50 via-white to-cyan-50" title={<>Kickstart with an <span className="text-gradient">internship</span></>} subtitle="Hands-on roles with mentorship. Apply before the deadline closes.">
        <SearchBox value={q} onChange={setQ} placeholder="Search internships" />
      </PageHero>
      <div className="container mx-auto px-4">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <FilterChips options={['Remote', 'Hybrid', 'On-site']} value={mode} onChange={setMode} layoutId="intern-mode" />
          <div className="flex gap-2">
            <Select value={cat} onValueChange={setCat}><SelectTrigger className="w-48 rounded-full bg-white"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">All categories</SelectItem>{CATEGORIES.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select>
            <Select value={sort} onValueChange={setSort}><SelectTrigger className="w-44 rounded-full bg-white"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="deadline">Deadline soonest</SelectItem><SelectItem value="stipend">Highest stipend</SelectItem><SelectItem value="title">Title A–Z</SelectItem></SelectContent></Select>
          </div>
        </div>
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((i, idx) => (
              <motion.div key={i.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(idx, 8) * 0.06 } }} exit={{ opacity: 0, scale: 0.95 }}>
                <InternshipCard item={i} applied={applied.includes(i.id)} onApply={() => setTarget(i)} />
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
