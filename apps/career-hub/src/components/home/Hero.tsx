import { Link } from '@tanstack/react-router';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Award, BookOpen, Briefcase, GraduationCap, Rocket, Sparkles, TrendingUp } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@project/components/ui/button';

const HEADLINE = ['Build', 'Your', 'Career.', 'Learn', 'New', 'Skills.', 'Discover', 'Opportunities.'];
const GRADIENT_WORDS = new Set(['Skills.', 'Opportunities.']);
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yBack = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const yFront = useTransform(scrollYProgress, [0, 1], [0, -60]);
  return (
    <section ref={ref} className="relative overflow-hidden pb-20 pt-32 md:pt-40">
      <motion.div style={{ y: yBack }} className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="blob absolute -left-24 top-10 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl" />
        <div className="blob absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-violet-400/25 blur-3xl [animation-delay:-6s]" />
        <div className="blob absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-purple-300/25 blur-3xl [animation-delay:-12s]" />
      </motion.div>
      <div className="container mx-auto grid items-center gap-14 px-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/80 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Jobs · Courses · Internships · Resources
          </motion.span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            {HEADLINE.map((w, i) => (
              <motion.span key={i} className={`mr-[0.25em] inline-block ${GRADIENT_WORDS.has(w) ? 'text-gradient' : ''}`}
                initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.6, ease, delay: 0.1 + i * 0.07 }}>{w}</motion.span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75, duration: 0.8 }} className="mt-6 max-w-xl text-lg text-muted-foreground">
            Explore job opportunities, industry-ready courses, internships, and valuable learning resources — all in one place.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.6, ease }} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="btn-press h-12 rounded-full bg-brand-gradient px-7 shadow-xl shadow-primary/30">
              <Link to="/jobs">Explore Opportunities <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="btn-press h-12 rounded-full border-primary/25 bg-white/70 px-7 backdrop-blur">
              <Link to="/courses"><BookOpen className="mr-2 h-4 w-4" /> Start Learning</Link>
            </Button>
          </motion.div>
        </div>
        <motion.div style={{ y: yFront }} className="relative hidden h-[460px] md:block"><HeroVisual /></motion.div>
      </div>
    </section>
  );
}

function Float({ children, className, delay = 0, amp = 10 }: { children: React.ReactNode; className: string; delay?: number; amp?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={`absolute ${className}`} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + delay, duration: 0.7, ease }}>
      <motion.div animate={reduce ? undefined : { y: [0, -amp, 0] }} transition={{ duration: 5 + delay * 2, repeat: Infinity, ease: 'easeInOut' }}>{children}</motion.div>
    </motion.div>
  );
}

function HeroVisual() {
  return (
    <>
      <Float className="left-[14%] top-[10%] w-[72%]" amp={6}>
        <div className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-2xl shadow-primary/20 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white"><GraduationCap /></div>
            <div><p className="text-sm font-bold">Your career path</p><p className="text-xs text-muted-foreground">Data Analyst track</p></div>
          </div>
          {[['SQL Foundations', 100], ['Power BI Dashboards', 72], ['Portfolio Project', 35]].map(([l, v], i) => (
            <div key={l} className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs"><span className="font-medium">{l}</span><span className="text-muted-foreground">{v}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary"><motion.div className="h-full rounded-full bg-brand-gradient" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ delay: 1.2 + i * 0.2, duration: 1.2, ease }} /></div>
            </div>
          ))}
        </div>
      </Float>
      <Float className="left-0 top-[58%]" delay={0.2}>
        <div className="flex items-center gap-3 rounded-2xl border bg-white p-3.5 pr-5 shadow-xl">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Briefcase className="h-5 w-5" /></div>
          <div><p className="text-xs text-muted-foreground">New job match</p><p className="text-sm font-bold">Frontend Developer</p></div>
        </div>
      </Float>
      <Float className="right-0 top-[66%]" delay={0.4} amp={12}>
        <div className="flex items-center gap-3 rounded-2xl border bg-white p-3.5 pr-5 shadow-xl">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600"><Award className="h-5 w-5" /></div>
          <div><p className="text-xs text-muted-foreground">Course completed</p><p className="text-sm font-bold">Excel for Finance</p></div>
        </div>
      </Float>
      <Float className="right-[4%] top-0" delay={0.3} amp={14}><Bubble icon={<TrendingUp className="h-5 w-5" />} tone="bg-blue-500" /></Float>
      <Float className="left-[4%] top-[2%]" delay={0.5} amp={9}><Bubble icon={<Rocket className="h-5 w-5" />} tone="bg-purple-500" /></Float>
      <Float className="bottom-0 left-[40%]" delay={0.6} amp={11}><Bubble icon={<BookOpen className="h-5 w-5" />} tone="bg-indigo-500" /></Float>
    </>
  );
}

const Bubble = ({ icon, tone }: { icon: React.ReactNode; tone: string }) => (
  <div className={`grid h-12 w-12 place-items-center rounded-2xl ${tone} text-white shadow-lg ring-4 ring-white`}>{icon}</div>
);
