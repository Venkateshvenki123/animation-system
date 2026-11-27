import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Briefcase, Download, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { categoryMeta, initials } from '../lib/categories';
import { FILE_TAG, fmtDate, formatNum } from '../lib/format';
import type { Course, Internship, Job, Resource } from '../lib/types';

export function CompanyLogo({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-[#16161B] font-mono text-xs font-semibold', className)}>
      {initials(name) || <Briefcase className="h-4 w-4" />}
    </div>
  );
}

export const Tag = ({ children, tone = 'default', className }: { children: React.ReactNode; tone?: 'default' | 'lime' | 'cyan' | 'red'; className?: string }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider',
    tone === 'lime' && 'border-primary/30 bg-primary/10 text-primary', tone === 'cyan' && 'border-sky-400/30 bg-sky-400/10 text-sky-300',
    tone === 'red' && 'border-red-400/30 bg-red-400/10 text-red-300', tone === 'default' && 'border-border text-muted-foreground', className)}>{children}</span>
);

export const ModeBadge = ({ mode }: { mode: string }) => (mode ? <Tag tone={mode === 'Remote' ? 'lime' : 'cyan'}>{mode}</Tag> : null);

const Meta = ({ k, v }: { k: string; v: string }) => <div><p className="mono-label text-[10px]">{k}</p><p className="mt-0.5 truncate font-mono text-xs text-zinc-200">{v}</p></div>;

export function JobCard({ job, onOpen, applied, active }: { job: Job; onOpen: () => void; applied?: boolean; active?: boolean }) {
  return (
    <button onClick={onOpen} className={cn('illuminate card-lift group flex h-full w-full flex-col rounded-2xl border bg-card p-5 text-left', active ? 'border-primary/60' : 'border-border')}>
      <div className="flex items-start gap-3">
        <CompanyLogo name={job.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold leading-snug">{job.title}</h3>
          <p className="truncate text-sm text-muted-foreground">{job.company}</p>
        </div>
        <ModeBadge mode={job.workMode} />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4">
        <Meta k="Loc" v={job.location || '—'} /><Meta k="Exp" v={job.experience || 'Any'} /><Meta k="CTC" v={job.salary || 'N/D'} />
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="mono-label text-[10px]">{job.category}</span>
        <span className={cn('flex items-center gap-1 overflow-hidden rounded-full px-3 py-1.5 text-xs font-semibold transition-all', applied ? 'bg-white/5 text-muted-foreground' : 'bg-primary text-primary-foreground')}>
          {applied ? 'Applied' : 'Apply'}<ArrowRight className="h-3.5 w-0 transition-all duration-300 group-hover:w-3.5" />
        </span>
      </div>
    </button>
  );
}

export function CourseThumb({ course, className }: { course: Course; className?: string }) {
  const Icon = categoryMeta(course.category).icon;
  return (
    <div className={cn('relative overflow-hidden bg-[#16161B]', className)}>
      {course.thumbnail ? <img src={course.thumbnail} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" /> : (
        <div className="img-zoom relative grid h-full w-full place-items-center">
          <div className="absolute inset-0 grid-lines" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,hsl(var(--primary)/0.18),transparent_55%)]" />
          <Icon className="relative h-14 w-14 text-zinc-300" strokeWidth={1.25} />
        </div>
      )}
      {course.free && <span className="absolute left-3 top-3"><Tag tone="lime">Free</Tag></span>}
    </div>
  );
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link to="/courses/$id" params={{ id: course.id }} className="illuminate card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <CourseThumb course={course} className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="mono-label text-[10px] text-sky-300">{course.category}</p>
        <h3 className="mt-2 line-clamp-2 font-semibold leading-snug">{course.title}</h3>
        <div className="mt-3 flex gap-2"><Tag>{course.duration}</Tag><Tag>{course.level}</Tag></div>
        <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-primary">Explore Course <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
      </div>
    </Link>
  );
}

/** Clock-dependent values only after hydration, so server and browser render the same first frame. */
export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  return now;
}

export function daysLeft(deadline: string, now: number | null) {
  if (!deadline || now === null) return null;
  return Math.ceil((new Date(deadline + 'T23:59:59').getTime() - now) / 864e5);
}

export function DeadlineBadge({ deadline }: { deadline: string }) {
  const d = daysLeft(deadline, useNow());
  if (d === null) return <Tag>—</Tag>;
  if (d < 0) return <Tag tone="red">Closed</Tag>;
  if (d <= 7) return <Tag tone="red"><span className="relative flex h-1.5 w-1.5"><span className="absolute inset-0 animate-ping rounded-full bg-red-400 motion-reduce:hidden" /><span className="relative h-1.5 w-1.5 rounded-full bg-red-400" /></span>Closing soon · {d}d</Tag>;
  return <Tag tone="lime"><span className="h-1.5 w-1.5 rounded-full bg-primary" />Open</Tag>;
}

export function InternshipCard({ item, onApply, applied }: { item: Internship; onApply: () => void; applied?: boolean }) {
  const closed = (daysLeft(item.deadline, useNow()) ?? 1) < 0;
  return (
    <motion.div className="illuminate group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:bg-[#16161B]">
      <div className="flex items-start justify-between gap-2"><CompanyLogo name={item.company} className="h-10 w-10" /><DeadlineBadge deadline={item.deadline} /></div>
      <h3 className="mt-4 font-semibold">{item.title}</h3>
      <p className="text-sm text-muted-foreground">{item.company}</p>
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
        <Meta k="Dur" v={item.duration} /><Meta k="Stipend" v={item.stipend || 'Unpaid'} /><Meta k="Apply by" v={fmtDate(item.deadline) || '—'} />
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <ModeBadge mode={item.workMode} />
        <button disabled={(closed && !applied) || applied} onClick={onApply} className={cn('btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60', applied ? 'bg-white/5 text-muted-foreground' : 'bg-primary text-primary-foreground')}>{applied ? 'Applied ✓' : closed ? 'Closed' : 'Apply now'}</button>
      </div>
    </motion.div>
  );
}

export function ResourceCard({ res, onOpen, index }: { res: Resource; onOpen: () => void; index?: number }) {
  return (
    <button onClick={onOpen} className="illuminate group flex h-full w-full flex-col rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:bg-[#16161B]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-muted-foreground">{index !== undefined ? `№ ${String(index + 1).padStart(3, '0')}` : res.type}</span>
        <Tag tone="cyan">{FILE_TAG[res.type] ?? 'PDF'}</Tag>
      </div>
      <FileText className="mt-6 h-8 w-8 text-zinc-500 transition-colors group-hover:text-primary" strokeWidth={1.25} />
      <h3 className="mt-4 font-semibold leading-snug">{res.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{res.description}</p>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="font-mono text-[11px] text-muted-foreground">{formatNum(res.downloads)} DL</span>
        <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full border border-border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
        </span>
      </div>
    </button>
  );
}
