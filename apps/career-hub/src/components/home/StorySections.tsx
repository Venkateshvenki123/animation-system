import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { BookOpenCheck, CheckCircle2, ChevronLeft, ChevronRight, Compass, Gift, GraduationCap, Loader2, MousePointerClick, Quote, RefreshCw, Rocket, Search, Send, Star, Target, Wrench } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { subscribeNewsletter } from '../../lib/content.functions';
import { Reveal, SectionHeading, Stagger, StaggerItem } from '../motion';

const STEPS = [
  { icon: Search, title: 'Explore opportunities', text: 'Browse jobs, courses and internships across eight industries.' },
  { icon: Target, title: 'Choose your path', text: 'Pick the course or internship that fits your goals.' },
  { icon: Wrench, title: 'Build your skills', text: 'Learn with free courses and downloadable resources.' },
  { icon: Rocket, title: 'Apply and grow', text: 'Apply in one click and track progress from your dashboard.' },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section className="container mx-auto mt-28 px-4">
      <SectionHeading eyebrow="How it works" title="Four steps to your next move" center />
      <div ref={ref} className="relative grid gap-8 md:grid-cols-4">
        <div className="absolute left-[12%] right-[12%] top-8 hidden h-0.5 bg-border md:block">
          <motion.div style={{ scaleX }} className="h-full origin-left bg-brand-gradient" />
        </div>
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.15} className="relative text-center">
            <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white shadow-lg shadow-primary/15 ring-1 ring-primary/10">
              <s.icon className="h-7 w-7 text-primary" />
              <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">{i + 1}</span>
            </div>
            <h3 className="mt-5 font-bold">{s.title}</h3>
            <p className="mx-auto mt-2 max-w-[16rem] text-sm text-muted-foreground">{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Gift, title: 'Free learning resources', text: 'Templates, notes and guides — free to download.' },
  { icon: Compass, title: 'Career opportunities', text: 'Curated roles from companies actively hiring.' },
  { icon: GraduationCap, title: 'Industry-relevant courses', text: 'Practical curricula built around real job skills.' },
  { icon: BookOpenCheck, title: 'Internship discovery', text: 'Find paid and remote internships before deadlines pass.' },
  { icon: MousePointerClick, title: 'Easy navigation', text: 'Search, filter and apply in a few clicks.' },
  { icon: RefreshCw, title: 'Regularly updated', text: 'Fresh listings and resources added continuously.' },
];

export function WhyUs() {
  return (
    <section className="relative mt-28 overflow-hidden bg-foreground py-24 text-white">
      <div className="blob absolute -right-20 -top-20 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="blob absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl [animation-delay:-8s]" />
      <div className="container relative mx-auto px-4">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Why choose us</p>
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Everything your career needs, in one place</h2>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(f => (
            <StaggerItem key={f.title}>
              <div className="group h-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition-colors duration-300 hover:border-white/25 hover:bg-white/10">
                <f.icon className="h-7 w-7 text-violet-300 transition-transform duration-300 group-hover:scale-110" />
                <h3 className="mt-4 font-bold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-white/65">{f.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  { name: 'Priya S.', role: 'Data Analyst (sample)', text: 'The SQL and Power BI course plus the interview kit helped me land my first analyst role.', tint: 'from-blue-500 to-violet-500' },
  { name: 'Rahul M.', role: 'QA Engineer (sample)', text: 'Found a Selenium internship here that turned into a full-time offer. The deadlines view is super handy.', tint: 'from-violet-500 to-fuchsia-500' },
  { name: 'Ananya K.', role: 'HR Executive (sample)', text: 'The resume template and HR interview questions made my job search so much less stressful.', tint: 'from-emerald-500 to-cyan-500' },
];

export function Testimonials() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const t = TESTIMONIALS[i];
  const go = (d: number) => { setDir(d); setI(v => (v + d + TESTIMONIALS.length) % TESTIMONIALS.length); };
  return (
    <section className="container mx-auto mt-28 px-4">
      <SectionHeading eyebrow="Testimonials" title="Stories from learners" subtitle="Sample testimonials shown for demonstration — replace with genuine feedback." center />
      <div className="relative mx-auto max-w-3xl">
        <div className="relative min-h-[260px] overflow-hidden rounded-3xl border bg-white p-8 shadow-xl shadow-primary/5 md:p-12">
          <Quote className="absolute right-8 top-8 h-12 w-12 text-primary/10" />
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={i} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.4 }}>
              <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-amber-400 text-amber-400" />)}</div>
              <p className="mt-5 text-lg font-medium leading-relaxed md:text-xl">"{t.text}"</p>
              <div className="mt-6 flex items-center gap-3">
                <div className={`grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br ${t.tint} font-bold text-white`}>{t.name[0]}</div>
                <div><p className="font-bold">{t.name}</p><p className="text-sm text-muted-foreground">{t.role}</p></div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button onClick={() => go(-1)} className="btn-press grid h-10 w-10 place-items-center rounded-full border bg-white" aria-label="Previous"><ChevronLeft className="h-4 w-4" /></button>
          {TESTIMONIALS.map((_, k) => <button key={k} onClick={() => { setDir(k > i ? 1 : -1); setI(k); }} aria-label={`Testimonial ${k + 1}`} className={`h-2 rounded-full transition-all duration-300 ${k === i ? 'w-8 bg-primary' : 'w-2 bg-border'}`} />)}
          <button onClick={() => go(1)} className="btn-press grid h-10 w-10 place-items-center rounded-full border bg-white" aria-label="Next"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const sub = useMutation({
    mutationFn: () => subscribeNewsletter({ data: { email } }),
    onSuccess: () => { toast.success("You're subscribed!"); setEmail(''); },
    onError: e => toast.error(e.message),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!z.email().safeParse(email).success) return setError('Enter a valid email address');
    setError(''); sub.mutate();
  };
  return (
    <section className="container mx-auto mt-28 px-4">
      <Reveal variant="scale" className="relative overflow-hidden rounded-[2rem] bg-brand-gradient px-6 py-14 text-center text-white md:px-16">
        <div className="blob absolute -left-10 -top-10 h-64 w-64 rounded-full bg-white/15 blur-2xl" />
        <div className="relative">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Never Miss an Opportunity.</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Get the latest jobs, courses, internships, and career resources directly in your inbox.</p>
          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" className="h-12 flex-1 rounded-full bg-white px-5 text-foreground outline-none ring-white/40 transition-shadow focus:ring-4" />
            <button disabled={sub.isPending || sub.isSuccess} className="btn-press flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 font-semibold">
              {sub.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : sub.isSuccess ? <CheckCircle2 className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              {sub.isSuccess ? 'Subscribed' : 'Subscribe'}
            </button>
          </form>
          {error && <p className="mt-2 text-sm text-white/90">{error}</p>}
        </div>
      </Reveal>
    </section>
  );
}
