import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Signal } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@project/components/ui/accordion';
import { Button } from '@project/components/ui/button';
import { CourseThumb } from '../../components/cards';
import { Page, Reveal, Shimmer } from '../../components/motion';
import { courseQuery } from '../../lib/queries';

export const Route = createFileRoute('/_site/courses/$id')({
  loader: async ({ context, params }) => {
    const c = await context.queryClient.query(courseQuery(params.id));
    if (!c) throw notFound();
    return { title: c.title };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Course'} — CareerHub` }] }),
  pendingComponent: () => <div className="container mx-auto grid gap-8 px-4 pt-32 lg:grid-cols-[1.4fr_1fr]"><Shimmer className="aspect-video" /><Shimmer className="h-80" /></div>,
  notFoundComponent: () => <div className="container mx-auto px-4 pt-40 text-center"><p className="text-xl font-bold">Course not found</p><Link to="/courses" className="text-primary">Back to courses</Link></div>,
  component: CourseDetail,
});

function CourseDetail() {
  const { id } = Route.useParams();
  const { data: course } = useSuspenseQuery(courseQuery(id));
  if (!course) return null;
  const weeks = Number(/\d+/.exec(course.duration)?.[0] ?? course.curriculum.length);
  return (
    <Page className="container mx-auto px-4 pt-28">
      <Link to="/courses" className="group mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />All courses</Link>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="group overflow-hidden rounded-3xl"><CourseThumb course={course} className="aspect-[16/8]" /></motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-8 text-sm font-semibold text-primary">{course.category}</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-1 text-3xl font-bold tracking-tight md:text-5xl">{course.title}</motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 flex gap-5 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{course.duration}</span><span className="flex items-center gap-1.5"><Signal className="h-4 w-4" />{course.level}</span>
          </motion.div>
          <Reveal className="mt-6 text-muted-foreground">{course.description}</Reveal>
          <Reveal className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Curriculum</h2>
            <Accordion type="single" collapsible className="overflow-hidden rounded-2xl border border-border bg-card">
              {course.curriculum.map((m, i) => (
                <AccordionItem key={i} value={String(i)} className="px-5 last:border-b-0">
                  <AccordionTrigger className="hover:no-underline"><span className="flex items-center gap-3"><span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, '0')}</span>{m.replace(/^Module \d+:\s*/, '')}</span><span className="ml-auto mr-3 font-mono text-[11px] text-muted-foreground">~{Math.max(1, Math.round(weeks / course.curriculum.length * 10) / 10)} wk</span></AccordionTrigger>
                  <AccordionContent className="pl-10 text-muted-foreground">{course.modules[i]?.lessons.length ? <ul className="space-y-1.5">{course.modules[i].lessons.map((l, j) => <li key={j} className="flex gap-2"><span className="font-mono text-[11px] text-primary">{i + 1}.{j + 1}</span>{l.url ? <a href={l.url} target="_blank" rel="noreferrer" className="hover:text-primary hover:underline">{l.title}</a> : l.title}</li>)}</ul> : <>Lessons, exercises and a short quiz covering {m.replace(/^Module \d+:\s*/, '').toLowerCase()}.</>}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
        <motion.aside initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
          <EnrollCard course={course} />
        </motion.aside>
      </div>
    </Page>
  );
}

function EnrollCard({ course }: { course: { title: string; category: string; free: boolean; price: string; instructor: string } }) {
  return (
    <div className="sticky top-24 rounded-2xl border border-border bg-card p-6">
      <p className="font-mono text-3xl font-semibold text-primary">{course.free ? 'FREE' : course.price || 'PAID'}</p>
      <p className="text-sm text-muted-foreground">{course.instructor ? `Taught by ${course.instructor}. ` : ''}Request a seat — no account needed.</p>
      <Button asChild className="btn-press mt-6 w-full rounded-full bg-primary text-primary-foreground">
        <Link to="/request" search={{ type: 'Course', title: course.title, category: course.category }}>Request enrollment</Link>
      </Button>
      <Link to="/track-request" className="mt-3 block text-center text-xs text-muted-foreground hover:text-primary">Already requested? Track it</Link>
    </div>
  );
}
