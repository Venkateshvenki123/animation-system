import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Loader2, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { subscribeNewsletter } from '../../lib/content.functions';
import { MaskText, Reveal, SectionHeading } from '../motion';

const STEPS = [
  ['Explore opportunities', 'Browse jobs, courses and internships across eight industries — or hit ⌘K and jump anywhere.'],
  ['Choose your course or internship', 'Compare durations, stipends, levels and deadlines side by side.'],
  ['Build your skills', 'Learn with free courses and downloadable resources, tracking progress as you go.'],
  ['Apply and grow your career', 'Apply in a minute — no account needed — or request what you cannot find.'],
];

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-55%']);
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section ref={ref} className="relative mt-32 h-[260vh] max-md:h-auto">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden max-md:static max-md:h-auto">
        <div className="container mx-auto px-4"><SectionHeading index="04" eyebrow="How it works" title="Four steps. One trajectory." /></div>
        <div className="container mx-auto px-4">
          <div className="relative mb-8 h-px bg-border"><motion.div style={{ scaleX: line }} className="absolute inset-0 origin-left bg-primary" /></div>
          <motion.div style={{ x }} className="flex gap-5 max-md:!transform-none max-md:flex-col">
            {STEPS.map(([t, d], i) => (
              <div key={t} className="illuminate group flex h-[300px] w-[78vw] shrink-0 flex-col rounded-2xl border border-border bg-card p-8 transition-colors hover:bg-[#16161B] max-md:h-auto max-md:w-full sm:w-[460px]">
                <p className="font-mono text-sm text-primary">{String(i + 1).padStart(2, '0')} /</p>
                <h3 className="mt-auto text-3xl font-bold tracking-tight">{t}</h3>
                <p className="mt-3 text-muted-foreground">{d}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  ['Free learning resources', 'Templates, notes and guides — free to download.'],
  ['Career opportunities', 'Curated roles from companies actively hiring.'],
  ['Industry-relevant courses', 'Practical curricula built around real job skills.'],
  ['Internship discovery', 'Paid and remote internships before deadlines pass.'],
  ['Easy navigation', 'Command palette, filters and one-click apply.'],
  ['Regularly updated content', 'Fresh listings and resources added continuously.'],
];

export function WhyMatrix() {
  return (
    <section className="container mx-auto mt-32 px-4">
      <SectionHeading index="05" eyebrow="Why choose us" title="Built differently." />
      <Reveal className="grid overflow-hidden rounded-2xl border border-border sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([t, d], i) => (
          <div key={t} className="group relative min-h-[200px] border-b border-r border-border p-7 transition-colors duration-300 hover:bg-[#16161B] max-sm:border-r-0 sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0 [&:nth-last-child(-n+3)]:lg:border-b-0">
            <span className="absolute right-5 top-5 font-mono text-xs text-muted-foreground transition-colors group-hover:text-primary">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-14 text-xl font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

const TESTIMONIALS = [
  { name: 'Priya S.', role: 'Data Analyst', text: 'The SQL and Power BI course plus the interview kit got me my first analyst role.', img: 'https://i.pravatar.cc/160?img=47' },
  { name: 'Rahul M.', role: 'QA Engineer', text: 'Found a Selenium internship here that turned into a full-time offer.', img: 'https://i.pravatar.cc/160?img=12' },
  { name: 'Ananya K.', role: 'HR Executive', text: 'The resume template and HR question bank made the search far less stressful.', img: 'https://i.pravatar.cc/160?img=32' },
];
const DUR = 7000;

export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (paused) return; const t = setTimeout(() => setI(v => (v + 1) % TESTIMONIALS.length), DUR); return () => clearTimeout(t); }, [i, paused]);
  const t = TESTIMONIALS[i];
  const go = (d: number) => setI(v => (v + d + TESTIMONIALS.length) % TESTIMONIALS.length);
  return (
    <section className="container mx-auto mt-32 px-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <SectionHeading index="06" eyebrow="Testimonials · sample content" title="In their words." />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-[2fr_1fr]">
        <div className="relative min-h-[280px] bg-card p-8 md:p-12">
          <span className="absolute left-6 top-2 font-serif text-8xl leading-none text-primary/20">"</span>
          <AnimatePresence mode="wait">
            <motion.blockquote key={i} initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 0.5 }} className="relative mt-8 text-2xl font-semibold leading-snug tracking-tight md:text-4xl">{t.text}</motion.blockquote>
          </AnimatePresence>
        </div>
        <div className="flex flex-col bg-card p-8">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <img src={t.img} alt="" loading="lazy" width={64} height={64} className="h-16 w-16 rounded-full border border-border object-cover grayscale" />
              <p className="mt-4 text-lg font-semibold">{t.name}</p>
              <p className="font-mono text-xs text-muted-foreground">{t.role} · SAMPLE</p>
              <div className="mt-3 flex gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-primary text-primary" />)}</div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-auto pt-8">
            <div className="flex gap-1.5">{TESTIMONIALS.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Testimonial ${k + 1}`} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                {k === i && <motion.span key={`${i}-${paused}`} className="block h-full bg-primary" initial={{ width: paused ? '100%' : '0%' }} animate={{ width: '100%' }} transition={{ duration: paused ? 0 : DUR / 1000, ease: 'linear' }} />}
                {k < i && <span className="block h-full bg-primary/50" />}
              </button>
            ))}</div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => go(-1)} aria-label="Previous testimonial" className="btn-press grid h-10 w-10 place-items-center rounded-full border border-border hover:border-primary hover:text-primary"><ChevronLeft className="h-4 w-4" /></button>
              <button onClick={() => go(1)} aria-label="Next testimonial" className="btn-press grid h-10 w-10 place-items-center rounded-full border border-border hover:border-primary hover:text-primary"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const sub = useMutation({ mutationFn: () => subscribeNewsletter({ data: { email } }), onSuccess: () => { toast.success("You're subscribed!"); setEmail(''); }, onError: e => toast.error(e.message) });
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!z.email().safeParse(email).success) return setError('Enter a valid email address'); setError(''); sub.mutate(); };
  return (
    <section className="mt-32 border-y border-border bg-card">
      <div className="container mx-auto grid items-center gap-10 px-4 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl font-bold tracking-tight md:text-6xl"><MaskText lines={['Never Miss an', 'Opportunity.']} lineClassName={i => (i ? 'text-primary' : '')} /></h2>
          <Reveal delay={0.1}><p className="mt-5 max-w-md text-muted-foreground">Get the latest jobs, courses, internships, and career resources directly in your inbox.</p></Reveal>
        </div>
        <Reveal variant="right">
          <form onSubmit={submit} className="search-glow flex items-center gap-2 rounded-full border border-border bg-background p-1.5 pl-5">
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" className="h-11 min-w-0 flex-1 bg-transparent font-mono text-sm outline-none" />
            <button disabled={sub.isPending || sub.isSuccess} className="btn-press relative flex h-11 items-center gap-2 overflow-hidden rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={sub.isSuccess ? 'ok' : sub.isPending ? 'p' : 's'} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} className="flex items-center gap-2">
                  {sub.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : sub.isSuccess ? <><Check className="h-4 w-4" />Subscribed</> : 'Subscribe'}
                </motion.span>
              </AnimatePresence>
            </button>
          </form>
          {sub.isSuccess && <Burst />}
          {error && <p className="mt-2 pl-5 font-mono text-xs text-destructive">{error}</p>}
        </Reveal>
      </div>
    </section>
  );
}

function Burst() {
  return (
    <div aria-hidden className="pointer-events-none relative -mt-6 ml-auto h-0 w-24">
      {Array.from({ length: 10 }).map((_, k) => {
        const a = (k / 10) * Math.PI * 2;
        return <motion.span key={k} className="absolute left-1/2 top-0 h-1.5 w-1.5 rounded-sm bg-primary" initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(a) * 60, y: Math.sin(a) * 40, opacity: 0, rotate: 180 }} transition={{ duration: 0.9, ease: 'easeOut' }} />;
      })}
    </div>
  );
}
