import { Link, useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { fmtDate } from '../../lib/format';
import type { Course, Internship, Resource } from '../../lib/types';
import { ApplyDialog } from '../ApplyDialog';
import { CompanyLogo, CourseCard, DeadlineBadge, ModeBadge, ResourceCard } from '../cards';
import { Magnetic, MaskText, Reveal, Stagger, StaggerItem } from '../motion';

export function SplitExplorer({ courses, internships }: { courses: Course[]; internships: Internship[] }) {
  const [mode, setMode] = useState<'courses' | 'internships'>('courses');
  const [cat, setCat] = useState('');
  const [target, setTarget] = useState<Internship | null>(null);
  const cats = useMemo(() => [...new Set((mode === 'courses' ? courses : internships).map(x => x.category).filter(Boolean))], [mode, courses, internships]);
  const cs = courses.filter(c => !cat || c.category === cat);
  const is = internships.filter(i => !cat || i.category === cat);
  return (
    <section className="container mx-auto mt-32 grid gap-10 px-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="lg:sticky lg:top-28 lg:h-fit">
        <Reveal><p className="mono-label mb-4"><span className="text-lime">02</span> [ EXPLORER ]</p></Reveal>
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl"><MaskText lines={['Learn it.', 'Then live it.']} lineClassName={i => (i ? 'text-zinc-500' : '')} /></h2>
        <Reveal delay={0.1} className="mt-8 inline-flex rounded-full border border-border bg-card p-1">
          {(['courses', 'internships'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setCat(''); }} className={cn('relative rounded-full px-5 py-2 text-sm font-medium', mode === m ? 'text-primary-foreground' : 'text-muted-foreground')}>
              {mode === m && <motion.span layoutId="explorer-mode" className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{m === 'courses' ? 'Popular Courses' : 'Latest Internships'}</span>
            </button>
          ))}
        </Reveal>
        <Reveal delay={0.15} className="mt-6 flex flex-wrap gap-2">
          {['', ...cats].map(c => (
            <button key={c || 'all'} onClick={() => setCat(c)} className={cn('rounded-full border px-3 py-1 font-mono text-[11px] transition-colors', cat === c ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground')}>{c || 'All'}</button>
          ))}
        </Reveal>
        <Reveal delay={0.2} className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border">
          <div className="bg-card p-4"><p className="mono-label text-[10px]">Showing</p><p className="mt-1 font-mono text-2xl">{mode === 'courses' ? cs.length : is.length}</p></div>
          <div className="bg-card p-4"><p className="mono-label text-[10px]">{mode === 'courses' ? 'Price' : 'Remote'}</p><p className="mt-1 font-mono text-2xl text-primary">{mode === 'courses' ? 'FREE' : is.filter(i => i.workMode === 'Remote').length}</p></div>
        </Reveal>
        <Reveal delay={0.25} className="mt-6"><Link to={mode === 'courses' ? '/courses' : '/internships'} className="group inline-flex items-center gap-2 text-sm font-semibold text-primary">View all {mode}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link></Reveal>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={mode + cat} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
          {mode === 'courses' ? (
            <div className="grid gap-4 sm:grid-cols-2">{cs.map((c, i) => <div key={c.id} className={cn(i % 3 === 0 && 'sm:col-span-2')}><CourseCard course={c} /></div>)}</div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {is.map(i => (
                <div key={i.id} className="group grid grid-cols-[auto_1fr] items-center gap-4 p-5 transition-colors hover:bg-[#16161B] md:grid-cols-[auto_1fr_auto_auto]">
                  <CompanyLogo name={i.company} className="h-10 w-10" />
                  <div className="min-w-0"><p className="truncate font-semibold">{i.title}</p><p className="truncate font-mono text-xs text-muted-foreground">{i.company} · {i.duration} · <span className="text-sky-300">{i.stipend || 'Unpaid'}</span> · due {fmtDate(i.deadline)}</p></div>
                  <div className="col-span-2 flex items-center gap-2 md:col-span-1"><ModeBadge mode={i.workMode} /><DeadlineBadge deadline={i.deadline} /></div>
                  <button onClick={() => setTarget(i)} className="btn-press col-span-2 rounded-full border border-border px-4 py-1.5 text-xs font-semibold transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground md:col-span-1">Apply</button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <ApplyDialog target={target && { kind: 'Internship', id: target.id, title: target.title, company: target.company }} onClose={() => setTarget(null)} />
    </section>
  );
}

export function ResourcesVault({ items }: { items: Resource[] }) {
  const navigate = useNavigate();
  return (
    <section className="container mx-auto mt-32 px-4">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <Reveal><p className="mono-label mb-4"><span className="text-lime">03</span> [ RESOURCE VAULT ]</p></Reveal>
          <h2 className="text-3xl font-bold tracking-tight md:text-5xl"><MaskText lines={['The archive.']} /></h2>
          <Reveal delay={0.1}><p className="mt-4 max-w-lg text-muted-foreground">Resume templates, interview prep, technical notes, e-books, Excel sheets and programming guides — free.</p></Reveal>
        </div>
        <Magnetic><Link to="/resources" className="btn-press flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">View All Resources <ArrowRight className="h-4 w-4" /></Link></Magnetic>
      </div>
      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" gap={0.06}>
        {items.map((r, i) => <StaggerItem key={r.id}><ResourceCard res={r} index={i} onOpen={() => navigate({ to: '/resources', search: { open: r.id } })} /></StaggerItem>)}
      </Stagger>
    </section>
  );
}
