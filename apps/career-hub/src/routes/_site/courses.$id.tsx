import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Clock, Hourglass, Loader2, Signal, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { loginWithRedirect } from 'zitejs/auth';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@project/components/ui/accordion';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { CourseThumb } from '../../components/cards';
import { Page, Reveal, Shimmer } from '../../components/motion';
import { courseQuery, courseStatusQuery } from '../../lib/queries';
import { requestCourse } from '../../lib/user.functions';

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
                  <AccordionContent className="pl-10 text-muted-foreground">Lessons, exercises and a short quiz covering {m.replace(/^Module \d+:\s*/, '').toLowerCase()}.</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
        <motion.aside initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
          <EnrollCard courseId={course.id} />
        </motion.aside>
      </div>
    </Page>
  );
}

function EnrollCard({ courseId }: { courseId: string }) {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const { data: status, isLoading } = useQuery({ ...courseStatusQuery(courseId), enabled: !!user });
  const [msg, setMsg] = useState('');
  const req = useMutation({
    mutationFn: () => requestCourse({ data: { courseId, message: msg || undefined } }),
    onSuccess: () => { toast.success('Request sent for approval'); return qc.invalidateQueries({ queryKey: ['courseRequests'] }); },
    onError: e => toast.error(e.message),
  });
  const s = status?.status;
  return (
    <div className="sticky top-24 rounded-2xl border border-border bg-card p-6">
      <p className="font-mono text-3xl font-semibold text-primary">FREE</p>
      <p className="text-sm text-muted-foreground">Enrollment is reviewed by our team.</p>
      <div className="mt-6">
        {!user ? <Button className="btn-press w-full rounded-full bg-primary text-primary-foreground" onClick={() => loginWithRedirect()}>Sign in to enroll</Button>
          : isLoading ? <Shimmer className="h-10" />
          : s === 'Approved' ? <StatusLine icon={<CheckCircle2 className="h-5 w-5" />} tone="bg-primary/10 text-primary" text="You're enrolled — track progress in your dashboard." />
          : s === 'Pending' ? <StatusLine icon={<Hourglass className="h-5 w-5" />} tone="bg-sky-400/10 text-sky-400" text="Your request is awaiting approval." />
          : <div className="space-y-3">
              {s === 'Rejected' && <StatusLine icon={<XCircle className="h-5 w-5" />} tone="bg-sky-400/10 text-sky-400" text={`Previous request declined: ${status?.reason}`} />}
              <Textarea rows={3} placeholder="Why do you want to take this course? (optional)" value={msg} onChange={e => setMsg(e.target.value)} />
              <Button className="btn-press w-full rounded-full bg-primary text-primary-foreground" disabled={req.isPending} onClick={() => req.mutate()}>{req.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Request enrollment</Button>
            </div>}
      </div>
    </div>
  );
}

const StatusLine = ({ icon, tone, text }: { icon: React.ReactNode; tone: string; text: string }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex items-start gap-2 rounded-xl p-3 text-sm font-medium ${tone}`}>{icon}<span>{text}</span></motion.div>
);
