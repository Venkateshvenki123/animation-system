import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';

export function PageHero({ eyebrow, title, subtitle, tone, icon, children }: { eyebrow: string; title: ReactNode; subtitle: string; tone: string; icon: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-32">
      <div className={cn('pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-90', tone)} />
      <div className="pointer-events-none absolute inset-0 -z-10 grid-bg [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="blob pointer-events-none absolute -right-16 top-10 -z-10 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white shadow-sm">{icon}</span>{eyebrow}
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 }} className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight md:text-5xl">{title}</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.6 }} className="mt-3 max-w-2xl text-muted-foreground">{subtitle}</motion.p>
        {children && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-8">{children}</motion.div>}
      </div>
    </section>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="search-glow flex h-14 max-w-2xl items-center gap-3 rounded-2xl border bg-white px-4 shadow-lg shadow-primary/5">
      <Search className="h-5 w-5 text-muted-foreground" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="h-full flex-1 bg-transparent outline-none" aria-label="Search" />
      {value && <button onClick={() => onChange('')} aria-label="Clear" className="rounded-full p-1 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>}
    </div>
  );
}

export function FilterChips({ options, value, onChange, layoutId }: { options: string[]; value: string; onChange: (v: string) => void; layoutId: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {['All', ...options].map(o => {
        const active = (value || 'All') === o;
        return (
          <button key={o} onClick={() => onChange(o === 'All' ? '' : o)} className={cn('relative rounded-full border px-4 py-1.5 text-sm font-medium transition-colors', active ? 'border-transparent text-white' : 'bg-white text-muted-foreground hover:text-foreground')}>
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-brand-gradient" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            <span className="relative">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="col-span-full rounded-2xl border border-dashed bg-white p-12 text-center">
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
