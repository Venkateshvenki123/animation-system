import { useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { CATEGORIES } from '../../lib/categories';
import { CountUp, Reveal, Stagger, StaggerItem } from '../motion';

const TABS = [
  { key: 'jobs', label: 'Jobs', to: '/jobs', ph: 'Job title, skill or company…' },
  { key: 'courses', label: 'Courses', to: '/courses', ph: 'What do you want to learn?' },
  { key: 'internships', label: 'Internships', to: '/internships', ph: 'Internship role or company…' },
  { key: 'resources', label: 'Resources', to: '/resources', ph: 'Resume, interview, Excel…' },
] as const;
const POPULAR = ['React', 'Data Analyst', 'Excel', 'Selenium', 'AR Caller', 'Digital Marketing'];

export function SearchSection() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const go = (query: string, category?: string) => navigate({ to: tab.to, search: { q: query || undefined, category } as never });
  return (
    <section className="container relative z-10 mx-auto -mt-6 px-4">
      <Reveal variant="scale" className="mx-auto max-w-4xl rounded-3xl border bg-white/90 p-3 shadow-2xl shadow-primary/10 backdrop-blur-xl md:p-5">
        <div className="mb-3 flex flex-wrap gap-1">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t)} className={cn('relative rounded-full px-4 py-2 text-sm font-semibold transition-colors', tab.key === t.key ? 'text-white' : 'text-muted-foreground hover:text-foreground')}>
              {tab.key === t.key && <motion.span layoutId="search-tab" className="absolute inset-0 rounded-full bg-brand-gradient" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">Search {t.label}</span>
            </button>
          ))}
        </div>
        <form onSubmit={e => { e.preventDefault(); go(q); }} className="search-glow flex items-center gap-2 rounded-2xl border bg-background p-2 pl-4">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
          <AnimatePresence mode="wait">
            <motion.input key={tab.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}
              value={q} onChange={e => setQ(e.target.value)} placeholder={tab.ph} className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </AnimatePresence>
          <button className="btn-press flex h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white">Search <ArrowRight className="hidden h-4 w-4 sm:block" /></button>
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="flex items-center gap-1 text-muted-foreground"><TrendingUp className="h-4 w-4" /> Popular:</span>
          {POPULAR.map(p => <button key={p} onClick={() => go(p)} className="btn-press rounded-full border bg-secondary/60 px-3 py-1 text-xs font-medium hover:border-primary/40 hover:text-primary">{p}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {CATEGORIES.slice(0, 5).map(c => <button key={c.name} onClick={() => go('', c.name)} className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline">{c.name}</button>)}
        </div>
      </Reveal>
    </section>
  );
}

export function StatsSection({ stats }: { stats: { jobs: number; courses: number; internships: number; resources: number; learners: number } }) {
  const items = [
    ['Jobs Available', stats.jobs], ['Free Courses', stats.courses], ['Internship Opportunities', stats.internships],
    ['Learning Resources', stats.resources], ['Active Learners', stats.learners],
  ] as const;
  return (
    <section className="container mx-auto mt-20 px-4">
      <Stagger className="grid grid-cols-2 gap-4 rounded-3xl bg-brand-gradient p-1 md:grid-cols-5">
        {items.map(([label, v], i) => (
          <StaggerItem key={label} className={cn(i === 4 && 'col-span-2 md:col-span-1')}>
            <div className="h-full rounded-[1.3rem] bg-white/95 px-5 py-7 text-center">
              <CountUp value={v} className="text-3xl font-extrabold tracking-tight text-gradient md:text-4xl" />
              <p className="mt-1 text-xs font-medium text-muted-foreground md:text-sm">{label}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-3 text-center text-xs text-muted-foreground">Live counts from the platform database</p>
    </section>
  );
}
