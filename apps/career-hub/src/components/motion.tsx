import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, type Variants } from 'framer-motion';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

const ease = [0.22, 1, 0.36, 1] as const;

/** Section reveal when scrolled into view. Variants differ per use to avoid sameness. */
const presets: Record<string, Variants> = {
  up: { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -32 }, show: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 32 }, show: { opacity: 1, x: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  blur: { hidden: { opacity: 0, filter: 'blur(8px)' }, show: { opacity: 1, filter: 'blur(0px)' } },
};

export function Reveal({
  children, className, variant = 'up', delay = 0,
}: { children: ReactNode; className?: string; variant?: keyof typeof presets; delay?: number }) {
  return (
    <motion.div
      className={className}
      variants={presets[variant]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({ children, className, gap = 0.08 }: { children: ReactNode; className?: string; gap?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease } },
};

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={cn('h-full', className)} variants={itemVariants}>{children}</motion.div>;
}

/** Page entrance: fade in + slight rise. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease }}
    >
      {children}
    </motion.main>
  );
}

export function CountUp({ value, className, suffix = '' }: { value: number; className?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setDisplay(value); return; }
    const controls = animate(0, value, { duration: 1.6, ease, onUpdate: v => setDisplay(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);
  return <span ref={ref} className={cn('font-mono tabular-nums', className)}>{formatNum(display)}{suffix}</span>;
}

/** Locale-free grouping so server and browser render identical text. */
export const formatNum = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Editorial headline: each line slides up out of an overflow mask. */
export function MaskText({ lines, className, delay = 0, lineClassName }: { lines: ReactNode[]; className?: string; delay?: number; lineClassName?: (i: number) => string }) {
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span className={cn('block', lineClassName?.(i))} initial={{ y: '105%' }} whileInView={{ y: '0%' }} viewport={{ once: true }} transition={{ duration: 0.9, ease, delay: delay + i * 0.12 }}>{l}</motion.span>
        </span>
      ))}
    </span>
  );
}

/** Pulls gently toward the cursor and springs back. */
export function Magnetic({ children, className, strength = 0.3 }: { children: ReactNode; className?: string; strength?: number }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15 }), sy = useSpring(y, { stiffness: 220, damping: 15 });
  const reduce = useReducedMotion();
  const move = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength);
  };
  return <motion.div className={cn('inline-block', className)} style={{ x: sx, y: sy }} onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0); }}>{children}</motion.div>;
}

export function Marquee({ children, reverse, duration = 40, className }: { children: ReactNode; reverse?: boolean; duration?: number; className?: string }) {
  return (
    <div className={cn('marquee-wrap overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]', className)}>
      <div className={cn('marquee gap-3', reverse && 'marquee-reverse')} style={{ ['--dur' as string]: `${duration}s` }}>
        <div className="flex shrink-0 gap-3">{children}</div>
        <div className="flex shrink-0 gap-3" aria-hidden>{children}</div>
      </div>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center, index }: { eyebrow: string; title: ReactNode; subtitle?: string; center?: boolean; index?: string }) {
  return (
    <div className={cn('mb-10 max-w-2xl', center && 'mx-auto text-center')}>
      <Reveal><p className="mono-label mb-4 flex items-center gap-2" style={center ? { justifyContent: 'center' } : undefined}>{index && <span className="text-lime">{index}</span>}[ {eyebrow} ]</p></Reveal>
      <h2 className="text-3xl font-bold tracking-tight md:text-5xl"><MaskText lines={[title]} /></h2>
      {subtitle && <Reveal delay={0.15}><p className="mt-4 text-muted-foreground">{subtitle}</p></Reveal>}
    </div>
  );
}

export function Shimmer({ className }: { className?: string }) {
  return <div className={cn('shimmer rounded-xl', className)} />;
}
