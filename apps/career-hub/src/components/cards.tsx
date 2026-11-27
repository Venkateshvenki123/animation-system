import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ArrowRight, Briefcase, CalendarClock, Clock, Download, FileText, IndianRupee, MapPin, Signal, Wallet } from 'lucide-react';
import { Badge } from '@project/components/ui/badge';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';
import { categoryMeta, COURSE_GRADIENTS, initials } from '../lib/categories';
import type { Course, Internship, Job, Resource } from '../lib/types';

export function CompanyLogo({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/15 to-violet-500/10 text-sm font-extrabold text-primary ring-1 ring-primary/10', className)}>
      {initials(name) || <Briefcase className="h-5 w-5" />}
    </div>
  );
}

const modeTone: Record<string, string> = {
  Remote: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Hybrid: 'bg-blue-50 text-blue-700 border-blue-200',
  'On-site': 'bg-amber-50 text-amber-700 border-amber-200',
};
export const ModeBadge = ({ mode }: { mode: string }) => mode ? <Badge variant="outline" className={cn('rounded-full font-medium', modeTone[mode])}>{mode}</Badge> : null;

export function JobCard({ job, onOpen, applied }: { job: Job; onOpen: () => void; applied?: boolean }) {
  return (
    <div className="card-lift group flex h-full flex-col rounded-2xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <CompanyLogo name={job.company} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold leading-snug group-hover:text-primary">{job.title}</h3>
          <p className="truncate text-sm text-muted-foreground">{job.company}</p>
        </div>
        <ModeBadge mode={job.workMode} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{job.location || '—'}</span>
        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{job.experience || 'Any'}</span>
        <span className="col-span-2 flex items-center gap-1.5"><IndianRupee className="h-3.5 w-3.5" />{job.salary || 'Not disclosed'}</span>
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="text-xs font-medium text-muted-foreground">{job.category}</span>
        <Button size="sm" onClick={onOpen} className="btn-press rounded-full" variant={applied ? 'secondary' : 'default'}>
          {applied ? 'Applied' : 'Apply'} <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </div>
    </div>
  );
}

export function CourseThumb({ course, className }: { course: Course; className?: string }) {
  const Icon = categoryMeta(course.category).icon;
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {course.thumbnail ? (
        <img src={course.thumbnail} alt="" loading="lazy" className="img-zoom h-full w-full object-cover" />
      ) : (
        <div className={cn('img-zoom grid h-full w-full place-items-center bg-gradient-to-br', COURSE_GRADIENTS[course.category] ?? COURSE_GRADIENTS['IT & Software'])}>
          <div className="absolute inset-0 grid-bg opacity-20" />
          <Icon className="h-14 w-14 text-white/90 drop-shadow-lg" strokeWidth={1.5} />
        </div>
      )}
      {course.free && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-primary backdrop-blur">FREE</span>}
    </div>
  );
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link to="/courses/$id" params={{ id: course.id }} className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border bg-card">
      <CourseThumb course={course} className="aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-primary">{course.category}</p>
        <h3 className="mt-1 line-clamp-2 font-bold leading-snug">{course.title}</h3>
        <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{course.duration}</span>
          <span className="flex items-center gap-1"><Signal className="h-3.5 w-3.5" />{course.level}</span>
        </div>
        <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-primary">Explore Course <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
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
  if (d === null) return null;
  const [label, tone] = d < 0 ? ['Closed', 'bg-muted text-muted-foreground'] : d <= 7 ? [`Closing in ${d}d`, 'bg-rose-50 text-rose-700 border-rose-200'] : ['Open', 'bg-emerald-50 text-emerald-700 border-emerald-200'];
  return (
    <Badge variant="outline" className={cn('gap-1.5 rounded-full', tone)}>
      {d >= 0 && d <= 7 && <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-60 motion-reduce:hidden" /><span className="relative h-1.5 w-1.5 rounded-full bg-rose-500" /></span>}
      {label}
    </Badge>
  );
}

export function InternshipCard({ item, onApply, applied }: { item: Internship; onApply: () => void; applied?: boolean }) {
  const closed = (daysLeft(item.deadline, useNow()) ?? 1) < 0;
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 hover:shadow-xl hover:shadow-primary/10">
      <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-gradient transition-transform duration-500 group-hover:scale-x-100" />
      <div className="flex items-start justify-between gap-2">
        <CompanyLogo name={item.company} className="h-10 w-10 rounded-lg" />
        <DeadlineBadge deadline={item.deadline} />
      </div>
      <h3 className="mt-4 font-bold">{item.title}</h3>
      <p className="text-sm text-muted-foreground">{item.company}</p>
      <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{item.duration}</p>
        <p className="flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" />{item.stipend || 'Unpaid'}</p>
        <p className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" />Apply by {item.deadline ? new Date(item.deadline + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '—'}</p>
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <ModeBadge mode={item.workMode} />
        <Button size="sm" variant={applied ? 'secondary' : 'outline'} disabled={closed && !applied} onClick={onApply} className="btn-press rounded-full">{applied ? 'Applied ✓' : closed ? 'Closed' : 'Apply now'}</Button>
      </div>
    </motion.div>
  );
}

const resTone: Record<string, string> = {
  'Resume Template': 'from-blue-500 to-indigo-500', 'Interview Prep': 'from-violet-500 to-purple-500', 'Technical Notes': 'from-cyan-500 to-blue-500',
  'E-book': 'from-fuchsia-500 to-pink-500', Excel: 'from-emerald-500 to-teal-500', 'Programming Guide': 'from-amber-500 to-orange-500',
};

export function ResourceCard({ res, onOpen }: { res: Resource; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="card-lift group flex h-full w-full flex-col rounded-2xl border bg-card p-5 text-left">
      <div className="flex items-center justify-between">
        <div className={cn('grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:-rotate-6', resTone[res.type] ?? resTone['E-book'])}><FileText className="h-5 w-5" /></div>
        <span className="grid h-9 w-9 translate-y-1 place-items-center rounded-full bg-secondary text-primary opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"><Download className="h-4 w-4" /></span>
      </div>
      <p className="mt-4 text-xs font-semibold text-primary">{res.type}</p>
      <h3 className="mt-1 font-bold leading-snug">{res.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{res.description}</p>
      <p className="mt-auto pt-4 text-xs text-muted-foreground">{res.downloads.toLocaleString('en-IN')} downloads</p>
    </button>
  );
}
