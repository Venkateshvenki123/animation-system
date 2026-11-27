import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Briefcase, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { Checkbox } from '@project/components/ui/checkbox';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { cn } from '@project/components/lib/utils';
import { ApplyDialog } from '../../components/ApplyDialog';
import { CompanyLogo, ModeBadge, Tag } from '../../components/cards';
import { Page, Shimmer } from '../../components/motion';
import { EmptyState, PageHero, SearchBox } from '../../components/PageBits';
import { CATEGORIES } from '../../lib/categories';
import { appliedQuery, jobsQuery } from '../../lib/queries';
import type { Job } from '../../lib/types';

const STEP = 10;
const MODES = ['Remote', 'Hybrid', 'On-site'];

export const Route = createFileRoute('/_site/jobs')({
  validateSearch: z.object({ q: z.string().optional(), category: z.string().optional(), job: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Jobs — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(jobsQuery),
  pendingComponent: () => <div className="container mx-auto grid gap-4 px-4 pt-44 lg:grid-cols-[1fr_1.2fr]"><div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Shimmer key={i} className="h-24" />)}</div><Shimmer className="h-[480px]" /></div>,
  component: JobsPage,
});

function useIsDesktop() {
  const [d, setD] = useState(false);
  useEffect(() => { const m = window.matchMedia('(min-width: 1024px)'); const on = () => setD(m.matches); on(); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  return d;
}

function JobsPage() {
  const { data: jobs } = useSuspenseQuery(jobsQuery);
  const { data: applied = [] } = useQuery(appliedQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const desktop = useIsDesktop();
  const [q, setQ] = useState(search.q ?? '');
  const [cats, setCats] = useState<string[]>(search.category ? [search.category] : []);
  const [modes, setModes] = useState<string[]>([]);
  const [shown, setShown] = useState(STEP);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [applyTo, setApplyTo] = useState<Job | null>(null);

  const filtered = useMemo(() => jobs.filter(j =>
    (!q || `${j.title} ${j.company} ${j.location} ${j.category}`.toLowerCase().includes(q.toLowerCase())) &&
    (!cats.length || cats.includes(j.category)) && (!modes.length || modes.includes(j.workMode))), [jobs, q, cats, modes]);
  const selected = jobs.find(j => j.id === search.job) ?? (desktop ? filtered[0] : undefined) ?? null;
  const select = (id?: string) => navigate({ search: s => ({ ...s, job: id }), replace: true, resetScroll: false });
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => { set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]); setShown(STEP); };
  const activeCount = cats.length + modes.length;

  return (
    <Page>
      <PageHero eyebrow="Jobs" icon={<Briefcase />} title={<>Find a role that <span className="text-primary">fits.</span></>} subtitle="Filter, preview and apply — without leaving the page.">
        <SearchBox value={q} onChange={v => { setQ(v); setShown(STEP); }} placeholder="Search by title, company or location" />
      </PageHero>
      <div className="container mx-auto grid gap-6 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div>
          <div className="mb-3 overflow-hidden rounded-2xl border border-border bg-card">
            <button onClick={() => setFiltersOpen(o => !o)} className="flex w-full items-center justify-between px-4 py-3 text-sm">
              <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-primary" />Filters {activeCount > 0 && <Tag tone="lime">{activeCount}</Tag>}</span>
              <span className="flex items-center gap-3 font-mono text-xs text-muted-foreground">{filtered.length} results<ChevronDown className={cn('h-4 w-4 transition-transform', filtersOpen && 'rotate-180')} /></span>
            </button>
            <AnimatePresence initial={false}>
              {filtersOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                  <div className="grid gap-5 border-t border-border p-4 sm:grid-cols-[2fr_1fr]">
                    <FilterGroup title="Category" options={CATEGORIES.map(c => c.name)} selected={cats} onToggle={v => toggle(cats, setCats, v)} cols />
                    <FilterGroup title="Work mode" options={MODES} selected={modes} onToggle={v => toggle(modes, setModes, v)} />
                  </div>
                  {activeCount > 0 && <button onClick={() => { setCats([]); setModes([]); }} className="px-4 pb-3 font-mono text-xs text-primary">Clear all</button>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {filtered.slice(0, shown).map((j, i) => (
                <motion.button layout key={j.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i % STEP, 8) * 0.03 } }} exit={{ opacity: 0 }}
                  onClick={() => select(j.id)} className={cn('group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border bg-card p-4 text-left transition-colors hover:bg-[#16161B]', selected?.id === j.id ? 'border-primary/50' : 'border-border')}>
                  {selected?.id === j.id && <motion.span layoutId="job-active" className="absolute inset-y-0 left-0 w-[3px] bg-primary" />}
                  <CompanyLogo name={j.company} className="h-10 w-10" />
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{j.title}</p><p className="truncate font-mono text-xs text-muted-foreground">{j.company} · {j.location} · <span className="text-sky-300">{j.salary || 'N/D'}</span></p></div>
                  <div className="hidden flex-col items-end gap-1 sm:flex"><ModeBadge mode={j.workMode} />{applied.includes(j.id) && <span className="font-mono text-[10px] text-primary">APPLIED</span>}</div>
                </motion.button>
              ))}
            </AnimatePresence>
            {!filtered.length && <EmptyState title="No jobs match" text="Try a different search or clear some filters." />}
            {shown < filtered.length && (
              <button onClick={() => setShown(s => s + STEP)} className="w-full rounded-xl border border-dashed border-border py-3 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary hover:text-primary">Load {Math.min(STEP, filtered.length - shown)} more</button>
            )}
          </div>
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-card">
            <AnimatePresence mode="wait">
              {selected ? <motion.div key={selected.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }}>
                <JobDetail job={selected} applied={applied.includes(selected.id)} onApply={() => setApplyTo(selected)} />
              </motion.div> : <div className="p-10 text-center text-muted-foreground">Select a job to preview it.</div>}
            </AnimatePresence>
          </div>
        </aside>
      </div>
      <Sheet open={!desktop && !!search.job && !!selected} onOpenChange={o => !o && select(undefined)}>
        <SheetContent className="w-full overflow-y-auto border-border bg-card p-0 sm:max-w-lg">
          <SheetHeader className="sr-only"><SheetTitle>{selected?.title}</SheetTitle></SheetHeader>
          {selected && <JobDetail job={selected} applied={applied.includes(selected.id)} onApply={() => { setApplyTo(selected); select(undefined); }} />}
        </SheetContent>
      </Sheet>
      <ApplyDialog target={applyTo && { kind: 'Job', id: applyTo.id, title: applyTo.title, company: applyTo.company }} onClose={() => setApplyTo(null)} />
    </Page>
  );
}

function FilterGroup({ title, options, selected, onToggle, cols }: { title: string; options: string[]; selected: string[]; onToggle: (v: string) => void; cols?: boolean }) {
  return (
    <div>
      <p className="mono-label mb-3 text-[10px]">{title}</p>
      <div className={cn('grid gap-2.5', cols && 'sm:grid-cols-2')}>
        {options.map(o => <label key={o} className="flex cursor-pointer items-center gap-2.5 text-sm transition-colors hover:text-primary"><Checkbox checked={selected.includes(o)} onCheckedChange={() => onToggle(o)} />{o}</label>)}
      </div>
    </div>
  );
}

function JobDetail({ job, applied, onApply }: { job: Job; applied: boolean; onApply: () => void }) {
  return (
    <div>
      <div className="border-b border-border p-7">
        <div className="flex items-start justify-between"><CompanyLogo name={job.company} className="h-14 w-14 text-sm" /><ModeBadge mode={job.workMode} /></div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight md:text-3xl">{job.title}</h2>
        <p className="text-muted-foreground">{job.company}</p>
        <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
          {[['Location', job.location], ['Experience', job.experience], ['Salary', job.salary || 'Not disclosed']].map(([k, v]) => (
            <div key={k} className="bg-background p-3"><p className="mono-label text-[10px]">{k}</p><p className="mt-1 truncate font-mono text-xs">{v || '—'}</p></div>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <button disabled={applied} onClick={onApply} className="btn-press flex-1 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{applied ? 'Already applied' : 'Apply now'}</button>
          {job.applyUrl && <a href={job.applyUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full border border-border px-5 text-sm hover:border-white/40">Site<ArrowUpRight className="h-3.5 w-3.5" /></a>}
        </div>
      </div>
      <div className="p-7">
        <p className="mono-label mb-3 text-[10px]">Description · {job.category}</p>
        <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">{job.description}</div>
      </div>
    </div>
  );
}
