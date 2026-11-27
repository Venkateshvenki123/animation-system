import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { CourseCard } from '../../components/cards';
import { Page, Shimmer } from '../../components/motion';
import { EmptyState, FilterChips, PageHero, SearchBox } from '../../components/PageBits';
import { CATEGORIES } from '../../lib/categories';
import { coursesQuery } from '../../lib/queries';

export const Route = createFileRoute('/_site/courses/')({
  validateSearch: z.object({ q: z.string().optional(), category: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Courses — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(coursesQuery),
  pendingComponent: () => <div className="container mx-auto grid gap-5 px-4 pt-40 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-72" />)}</div>,
  component: CoursesPage,
});

function CoursesPage() {
  const { data: courses } = useSuspenseQuery(coursesQuery);
  const search = Route.useSearch();
  const [q, setQ] = useState(search.q ?? '');
  const [cat, setCat] = useState(search.category ?? '');
  const [level, setLevel] = useState('all');
  const list = useMemo(() => courses.filter(c =>
    (!q || `${c.title} ${c.category}`.toLowerCase().includes(q.toLowerCase())) && (!cat || c.category === cat) && (level === 'all' || c.level === level)), [courses, q, cat, level]);
  return (
    <Page>
      <PageHero eyebrow="Courses" icon={<GraduationCap className="h-4 w-4" />} title={<>Industry-ready <span className="text-primary">courses</span></>} subtitle="Practical, project-based learning — request enrollment and track your progress.">
        <SearchBox value={q} onChange={setQ} placeholder="Search courses" />
      </PageHero>
      <div className="container mx-auto px-4">
        <Link to="/request" search={{ type: 'Course' }} className="group mb-8 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-primary/30 bg-primary/[0.04] p-4 transition-colors hover:bg-primary/[0.08]">
          <span className="text-sm"><span className="font-semibold text-foreground">Can't find the course you need?</span> <span className="text-muted-foreground">Request it — no account required.</span></span>
          <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-transform group-hover:translate-x-1">Request course</span>
        </Link>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <FilterChips options={CATEGORIES.map(c => c.name)} value={cat} onChange={setCat} layoutId="course-cat" />
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-44 rounded-full bg-card"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All levels</SelectItem>{['Beginner', 'Intermediate', 'Advanced'].map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((c, i) => (
              <motion.div key={c.id} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1, transition: { delay: Math.min(i, 8) * 0.04 } }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.3 }}>
                <CourseCard course={c} />
              </motion.div>
            ))}
          </AnimatePresence>
          {!list.length && <EmptyState title="No courses found" text="Try another category or search term." />}
        </motion.div>
      </div>
    </Page>
  );
}
