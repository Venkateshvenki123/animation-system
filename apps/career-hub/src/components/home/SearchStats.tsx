import { useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { CATEGORIES } from '../../lib/categories';
import type { Job } from '../../lib/types';
import { CompanyLogo, JobCard, ModeBadge, Tag } from '../cards';
import { CountUp, Marquee, Reveal, SectionHeading, Stagger, StaggerItem } from '../motion';

const TABS = [
  { key: 'jobs', label: 'Jobs', to: '/jobs', ph: 'Search jobs — title, skill, company' },
  { key: 'courses', label: 'Courses', to: '/courses', ph: 'Search courses — what do you want to learn?' },
  { key: 'internships', label: 'Internships', to: '/internships', ph: 'Search internships — role or company' },
  { key: 'resources', label: 'Resources', to: '/resources', ph: 'Search resources — resume, Excel, interview' },
] as const;
const TAGS = ['React', 'Data Analyst', 'Excel', 'Selenium', 'AR Caller', 'SEO', 'Python'];

export function SearchTicker() {
  const [tab, setTab] = useState<(typeof TABS)[number]>(TABS[0]);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const go = (to: string, query?: string, category?: string) => navigate({ to, search: { q: query || undefined, category } as never });
  const half = Math.ceil(CATEGORIES.length / 2);
  const pill = (c: (typeof CATEGORIES)[number]) => (
    <button key={c.name} onClick={() => go('/jobs', undefined, c.name)} className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm transition-colors hover:border-primary hover:text-primary">
      <c.icon className="h-4 w-4" />{c.name}
    </button>
  );
  return (
    <section className="relative">
      <Reveal className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-2">
          <div className="flex flex-wrap gap-1 p-1">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t)} className={cn('relative rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors', tab.key === t.key ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                {tab.key === t.key && <motion.span layoutId="search-mode" className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); go(tab.to, q); }} className="search-glow mt-1 flex items-center gap-3 rounded-xl border border-border bg-background px-4">
            <span className="font-mono text-primary">&gt;</span>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder={tab.ph} aria-label="Search" className="h-14 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
            <button className="btn-press flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"><Search className="h-4 w-4" /><span className="hidden sm:inline">Search</span></button>
          </form>
          <div className="flex flex-wrap items-center gap-2 p-3">
            <span className="mono-label text-[10px]">Trending:</span>
            {TAGS.map(t => <button key={t} onClick={() => go(tab.to, t)} className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary hover:text-primary">#{t}</button>)}
          </div>
        </div>
      </Reveal>
      <div className="mt-12 space-y-3">
        <Marquee duration={45}>{CATEGORIES.slice(0, half).concat(CATEGORIES.slice(0, half)).map((c, i) => <span key={i}>{pill(c)}</span>)}</Marquee>
        <Marquee duration={50} reverse>{CATEGORIES.slice(half).concat(CATEGORIES.slice(half)).map((c, i) => <span key={i}>{pill(c)}</span>)}</Marquee>
      </div>
    </section>
  );
}

type Stats = { jobs: number; courses: number; internships: number; resources: number; learners: number };

export function BentoHub({ stats, jobs }: { stats: Stats; jobs: Job[] }) {
  const navigate = useNavigate();
  const [hero, ...rest] = jobs;
  const metrics = [['Jobs Available', stats.jobs], ['Free Courses', stats.courses], ['Internships', stats.internships], ['Resources', stats.resources], ['Active Learners', stats.learners]] as const;
  const open = (id: string) => navigate({ to: '/jobs', search: { job: id } });
  return (
    <section className="container mx-auto mt-32 px-4">
      <SectionHeading index="01" eyebrow="Live platform" title="Opportunities, at a glance." subtitle="Real counts from the platform database, and the roles hiring right now." />
      <Stagger className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-5" gap={0.06}>
        {metrics.map(([label, v]) => (
          <StaggerItem key={label} className="bg-card p-5 last:col-span-2 md:last:col-span-1">
            <p className="mono-label text-[10px]">{label}</p>
            <CountUp value={v} className="mt-3 block text-3xl font-semibold md:text-4xl" />
            <p className="mt-1 font-mono text-[10px] text-primary">● LIVE</p>
          </StaggerItem>
        ))}
      </Stagger>
      <Stagger className="mt-4 grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-4">
        {hero && (
          <StaggerItem className="md:col-span-2 md:row-span-2">
            <div className="illuminate group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7">
              <div className="pointer-events-none absolute inset-0 grid-lines opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
              <div className="relative flex items-center justify-between"><Tag tone="lime">★ Featured job of the week</Tag><ModeBadge mode={hero.workMode} /></div>
              <div className="relative mt-auto pt-16">
                <CompanyLogo name={hero.company} className="h-14 w-14 text-sm" />
                <h3 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">{hero.title}</h3>
                <p className="mt-1 text-muted-foreground">{hero.company} · {hero.location}</p>
                <p className="mt-4 line-clamp-2 max-w-md text-sm text-muted-foreground">{hero.description.split('\n')[0]}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button onClick={() => open(hero.id)} className="btn-press flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Quick apply <ArrowUpRight className="h-4 w-4" /></button>
                  <span className="font-mono text-sm text-sky-300">{hero.salary || 'Salary not disclosed'}</span>
                  <span className="font-mono text-sm text-muted-foreground">{hero.experience}</span>
                </div>
              </div>
            </div>
          </StaggerItem>
        )}
        {rest.slice(0, 4).map(j => <StaggerItem key={j.id}><JobCard job={j} onOpen={() => open(j.id)} /></StaggerItem>)}
      </Stagger>
      <Reveal className="mt-6 flex justify-end"><button onClick={() => navigate({ to: '/jobs' })} className="group flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">All jobs <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></button></Reveal>
    </section>
  );
}
