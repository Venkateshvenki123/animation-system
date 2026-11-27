import { Link, useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@project/components/ui/button';
import { CATEGORIES } from '../../lib/categories';
import type { Course, Internship, Job, Resource } from '../../lib/types';
import { ApplyDialog } from '../ApplyDialog';
import { CourseCard, InternshipCard, JobCard, ResourceCard } from '../cards';
import { Reveal, SectionHeading, Stagger, StaggerItem } from '../motion';

export function CategoriesSection() {
  return (
    <section className="container mx-auto mt-28 px-4">
      <SectionHeading eyebrow="Explore categories" title={<>Find your <span className="text-gradient">field</span></>} subtitle="Browse jobs, courses and internships across the industries hiring right now." center />
      <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-4" gap={0.06}>
        {CATEGORIES.map(c => (
          <StaggerItem key={c.name}>
            <Link to="/jobs" search={{ category: c.name }} className={`card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-gradient-to-br ${c.tint} bg-white p-5`}>
              <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5 }} className="grid h-12 w-12 place-items-center rounded-xl bg-white shadow-sm">
                <c.icon className="h-6 w-6" />
              </motion.div>
              <h3 className="mt-4 font-bold text-foreground">{c.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{c.blurb}</p>
              <ArrowRight className="absolute bottom-5 right-5 h-4 w-4 -translate-x-2 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

const ViewAll = ({ to, label }: { to: '/jobs' | '/courses' | '/internships' | '/resources'; label: string }) => (
  <Button asChild variant="outline" className="btn-press rounded-full"><Link to={to}>{label} <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
);

export function FeaturedJobs({ jobs }: { jobs: Job[] }) {
  const navigate = useNavigate();
  return (
    <section className="container mx-auto mt-28 px-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Featured jobs" title="Roles hiring now" subtitle="Hand-picked openings from growing companies." />
        <Reveal className="mb-10"><ViewAll to="/jobs" label="All jobs" /></Reveal>
      </div>
      <Stagger className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {jobs.map(j => <StaggerItem key={j.id}><JobCard job={j} onOpen={() => navigate({ to: '/jobs', search: { job: j.id } })} /></StaggerItem>)}
      </Stagger>
    </section>
  );
}

export function CoursesCarousel({ courses }: { courses: Course[] }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * (track.current.clientWidth * 0.8), behavior: 'smooth' });
  return (
    <section className="mt-28 bg-gradient-to-b from-secondary/50 to-transparent py-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Popular courses" title={<>Learn skills employers <span className="text-gradient">want</span></>} />
          <Reveal className="mb-10 flex gap-2">
            <Button size="icon" variant="outline" className="btn-press rounded-full" onClick={() => scroll(-1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></Button>
            <Button size="icon" variant="outline" className="btn-press rounded-full" onClick={() => scroll(1)} aria-label="Next"><ChevronRight className="h-4 w-4" /></Button>
          </Reveal>
        </div>
        <Reveal variant="right">
          <div ref={track} className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none]">
            {courses.map(c => <div key={c.id} className="w-[280px] shrink-0 snap-start sm:w-[320px]"><CourseCard course={c} /></div>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function InternshipsShowcase({ items }: { items: Internship[] }) {
  const [target, setTarget] = useState<Internship | null>(null);
  return (
    <section className="container mx-auto mt-16 px-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Latest internships" title="Get real-world experience" subtitle="Paid and remote internships with application deadlines coming up." />
        <Reveal className="mb-10"><ViewAll to="/internships" label="All internships" /></Reveal>
      </div>
      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" gap={0.1}>
        {items.map(i => <StaggerItem key={i.id}><InternshipCard item={i} onApply={() => setTarget(i)} /></StaggerItem>)}
      </Stagger>
      <ApplyDialog target={target && { kind: 'Internship', id: target.id, title: target.title, company: target.company }} onClose={() => setTarget(null)} />
    </section>
  );
}

export function ResourcesSection({ items }: { items: Resource[] }) {
  const navigate = useNavigate();
  return (
    <section className="container mx-auto mt-28 px-4">
      <SectionHeading eyebrow="Learning resources" title="Free downloads to get ahead" subtitle="Resume templates, interview prep, technical notes, e-books, Excel sheets and programming guides." center />
      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" gap={0.07}>
        {items.map(r => <StaggerItem key={r.id}><ResourceCard res={r} onOpen={() => navigate({ to: '/resources', search: { open: r.id } })} /></StaggerItem>)}
      </Stagger>
      <Reveal className="mt-10 text-center"><Button asChild size="lg" className="btn-press rounded-full bg-brand-gradient"><Link to="/resources">View All Resources <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></Reveal>
    </section>
  );
}
