import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, Briefcase, Rocket } from 'lucide-react';
import { useEffect, useState, type MouseEvent } from 'react';
import { Magnetic, MaskText } from '../motion';
import type { Course, Internship, Job } from '../../lib/types';

export function Hero({ job, course, internship }: { job?: Job; course?: Course; internship?: Internship }) {
  return (
    <section className="relative overflow-hidden pb-20 pt-36 md:pt-44">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines [mask-image:radial-gradient(ellipse_60%_60%_at_60%_30%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-40 right-[10%] -z-10 h-[520px] w-[520px] rounded-full bg-primary/[0.07] blur-3xl" />
      <div className="container mx-auto grid items-center gap-14 px-4 lg:grid-cols-[3fr_2fr]">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mono-label flex items-center gap-2.5"><span className="pulse-dot" />[ ALL-IN-ONE CAREER ECOSYSTEM ]</motion.p>
          <h1 className="mt-7 text-[2.6rem] font-bold leading-[0.98] tracking-[-0.03em] sm:text-6xl xl:text-7xl">
            <MaskText delay={0.1} lines={['Build Your Career.', 'Learn New Skills.', 'Discover Opportunities.']} lineClassName={i => (i === 2 ? 'text-primary' : i === 1 ? 'text-zinc-400' : '')} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }} className="mt-7 max-w-xl text-lg text-muted-foreground">
            Explore job opportunities, industry-ready courses, internships, and valuable learning resources — all in one place.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link to="/jobs" className="btn-press group flex h-12 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground">Explore Opportunities<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
            </Magnetic>
            <Link to="/courses" className="btn-press flex h-12 items-center gap-2 rounded-full border border-white/15 px-7 font-medium transition-colors hover:border-white/40">Start Learning</Link>
          </motion.div>
        </div>
        <BentoStack job={job} course={course} internship={internship} />
      </div>
    </section>
  );
}

function BentoStack({ job, course, internship }: { job?: Job; course?: Course; internship?: Internship }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 18 });
  const [order, setOrder] = useState([0, 1, 2]);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setOrder(o => [o[2], o[0], o[1]]), 4200);
    return () => clearInterval(t);
  }, [reduce]);
  const move = (e: MouseEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); };
  const cards = [
    <StackCard key="j" icon={<Briefcase className="h-4 w-4" />} label="Featured job" title={job?.title ?? 'Frontend Developer'} sub={job?.company ?? '—'} meta={job?.salary || job?.location || ''} />,
    <StackCard key="c" icon={<BookOpen className="h-4 w-4" />} label="Course progress" title={course?.title ?? 'Data Analytics'} sub={course?.duration ?? ''} progress={64} />,
    <StackCard key="i" icon={<Rocket className="h-4 w-4" />} label="Internship stipend" title={internship?.stipend || 'Stipend'} sub={internship ? `${internship.title} · ${internship.company}` : ''} big />,
  ];
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 0.8 }} onMouseMove={move} onMouseLeave={() => { mx.set(0); my.set(0); }}
      className="relative mx-auto h-[360px] w-full max-w-sm [perspective:1000px]">
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative h-full w-full">
        <AnimatePresence initial={false}>
          {order.map((ci, pos) => (
            <motion.div key={ci} layout className="absolute inset-x-0" animate={{ top: pos * 70, scale: 1 - (2 - pos) * 0.06, opacity: pos === 2 ? 1 : 0.55 + pos * 0.15, zIndex: pos }}
              transition={{ type: 'spring', stiffness: 160, damping: 22 }} style={{ transformOrigin: 'top center' }}>
              {cards[ci]}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function StackCard({ icon, label, title, sub, meta, progress, big }: { icon: React.ReactNode; label: string; title: string; sub: string; meta?: string; progress?: number; big?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0E0E11]/90 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl">
      <div className="flex items-center justify-between"><span className="mono-label flex items-center gap-2 text-[10px]"><span className="text-primary">{icon}</span>{label}</span><span className="h-1.5 w-1.5 rounded-full bg-primary" /></div>
      <p className={big ? 'mt-4 font-mono text-3xl font-semibold text-primary' : 'mt-4 truncate text-lg font-semibold'}>{title}</p>
      <p className="mt-1 truncate text-sm text-muted-foreground">{sub}</p>
      {meta && <p className="mt-3 font-mono text-xs text-sky-300">{meta}</p>}
      {progress !== undefined && <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ delay: 1, duration: 1.4 }} /></div>}
    </div>
  );
}
