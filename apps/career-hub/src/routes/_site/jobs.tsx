import { createFileRoute } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, ChevronLeft, ChevronRight, Clock, IndianRupee, MapPin, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Checkbox } from '@project/components/ui/checkbox';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { cn } from '@project/components/lib/utils';
import { ApplyDialog } from '../../components/ApplyDialog';
import { CompanyLogo, JobCard, ModeBadge } from '../../components/cards';
import { itemVariants, Page, Shimmer } from '../../components/motion';
import { EmptyState, PageHero, SearchBox } from '../../components/PageBits';
import { CATEGORIES } from '../../lib/categories';
import { appliedQuery, jobsQuery } from '../../lib/queries';
import type { Job } from '../../lib/types';

const PER_PAGE = 9;
const MODES = ['Remote', 'Hybrid', 'On-site'];

export const Route = createFileRoute('/_site/jobs')({
  validateSearch: z.object({ q: z.string().optional(), category: z.string().optional(), job: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Jobs — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(jobsQuery),
  pendingComponent: () => <div className="container mx-auto grid gap-5 px-4 pt-40 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-48" />)}</div>,
  component: JobsPage,
});

function JobsPage() {
  const { data: jobs } = useSuspenseQuery(jobsQuery);
  const { data: applied = [] } = useQuery(appliedQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? '');
  const [cats, setCats] = useState<string[]>(search.category ? [search.category] : []);
  const [modes, setModes] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [applyTo, setApplyTo] = useState<Job | null>(null);

  const filtered = useMemo(() => jobs.filter(j =>
    (!q || `${j.title} ${j.company} ${j.location} ${j.category}`.toLowerCase().includes(q.toLowerCase())) &&
    (!cats.length || cats.includes(j.category)) && (!modes.length || modes.includes(j.workMode))), [jobs, q, cats, modes]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const shown = filtered.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const open = jobs.find(j => j.id === search.job) ?? null;
  const setOpen = (id?: string) => navigate({ search: s => ({ ...s, job: id }), replace: true, resetScroll: false });
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => { set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]); setPage(0); };

  const filters = (
    <div className="space-y-6">
      <FilterGroup title="Category" options={CATEGORIES.map(c => c.name)} selected={cats} onToggle={v => toggle(cats, setCats, v)} />
      <FilterGroup title="Work mode" options={MODES} selected={modes} onToggle={v => toggle(modes, setModes, v)} />
      {(cats.length > 0 || modes.length > 0) && <Button variant="ghost" size="sm" onClick={() => { setCats([]); setModes([]); }}>Clear filters</Button>}
    </div>
  );

  return (
    <Page>
      <PageHero eyebrow="Jobs" icon={<Briefcase className="h-4 w-4" />} tone="from-blue-50 via-white to-indigo-50" title={<>Find a role that <span className="text-gradient">fits you</span></>} subtitle="Filter by category and work mode, then apply in one click.">
        <SearchBox value={q} onChange={v => { setQ(v); setPage(0); }} placeholder="Search by title, company or location" />
      </PageHero>
      <div className="container mx-auto grid gap-8 px-4 lg:grid-cols-[240px_1fr]">
        <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border bg-white p-5">{filters}</div>
        </motion.aside>
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground"><span className="font-bold text-foreground">{filtered.length}</span> jobs found</p>
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileFilters(true)}><SlidersHorizontal className="mr-2 h-4 w-4" />Filters</Button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={`${page}-${cats.join()}-${modes.join()}`} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" initial="hidden" animate="show" exit={{ opacity: 0, y: -10 }} variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
              {shown.length ? shown.map(j => <motion.div key={j.id} variants={itemVariants}><JobCard job={j} applied={applied.includes(j.id)} onOpen={() => setOpen(j.id)} /></motion.div>)
                : <EmptyState title="No jobs match" text="Try a different search or clear some filters." />}
            </motion.div>
          </AnimatePresence>
          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button size="icon" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              {Array.from({ length: pages }).map((_, i) => <button key={i} onClick={() => setPage(i)} className={cn('h-9 w-9 rounded-lg text-sm font-semibold transition-colors', i === page ? 'bg-primary text-white' : 'hover:bg-muted')}>{i + 1}</button>)}
              <Button size="icon" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          )}
        </div>
      </div>
      <Sheet open={mobileFilters} onOpenChange={setMobileFilters}><SheetContent side="left"><SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader><div className="mt-6">{filters}</div></SheetContent></Sheet>
      <JobDetail job={open} applied={!!open && applied.includes(open.id)} onClose={() => setOpen(undefined)} onApply={() => { setApplyTo(open); setOpen(undefined); }} />
      <ApplyDialog target={applyTo && { kind: 'Job', id: applyTo.id, title: applyTo.title, company: applyTo.company }} onClose={() => setApplyTo(null)} />
    </Page>
  );
}

function FilterGroup({ title, options, selected, onToggle }: { title: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div>
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="space-y-2.5">
        {options.map(o => (
          <label key={o} className="flex cursor-pointer items-center gap-2.5 text-sm transition-colors hover:text-primary">
            <Checkbox checked={selected.includes(o)} onCheckedChange={() => onToggle(o)} />{o}
          </label>
        ))}
      </div>
    </div>
  );
}

function JobDetail({ job, applied, onClose, onApply }: { job: Job | null; applied: boolean; onClose: () => void; onApply: () => void }) {
  return (
    <Sheet open={!!job} onOpenChange={o => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        {job && (
          <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
            <motion.div variants={itemVariants} className="flex items-center gap-3 pt-4"><CompanyLogo name={job.company} className="h-14 w-14" /><div><SheetHeader className="p-0 text-left"><SheetTitle className="text-xl">{job.title}</SheetTitle></SheetHeader><p className="text-muted-foreground">{job.company}</p></div></motion.div>
            <motion.div variants={itemVariants} className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1"><Clock className="h-3.5 w-3.5" />{job.experience}</span>
              <span className="flex items-center gap-1 rounded-full bg-muted px-3 py-1"><IndianRupee className="h-3.5 w-3.5" />{job.salary || 'Not disclosed'}</span>
              <ModeBadge mode={job.workMode} />
            </motion.div>
            <motion.div variants={itemVariants} className="mt-6 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{job.description}</motion.div>
            <motion.div variants={itemVariants} className="mt-8 flex gap-2">
              <Button className="btn-press flex-1 rounded-full bg-brand-gradient" disabled={applied} onClick={onApply}>{applied ? 'Already applied' : 'Apply now'}</Button>
              {job.applyUrl && <Button variant="outline" asChild className="rounded-full"><a href={job.applyUrl} target="_blank" rel="noreferrer">Company site</a></Button>}
            </motion.div>
          </motion.div>
        )}
      </SheetContent>
    </Sheet>
  );
}
