import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@project/components/lib/utils';
import { MaskText } from './motion';

export function PageHero({ eyebrow, title, subtitle, icon, children }: { eyebrow: string; title: ReactNode; subtitle: string; tone?: string; icon: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pb-10 pt-36">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines [mask-image:radial-gradient(ellipse_70%_80%_at_20%_0%,black,transparent)]" />
      <div className="container mx-auto px-4">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mono-label flex items-center gap-2"><span className="text-primary [&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>[ {eyebrow} ]</motion.p>
        <h1 className="mt-5 max-w-4xl text-4xl font-bold tracking-[-0.03em] md:text-6xl"><MaskText lines={[title]} /></h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.6 }} className="mt-4 max-w-2xl text-muted-foreground">{subtitle}</motion.p>
        {children && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-8">{children}</motion.div>}
      </div>
    </section>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="search-glow flex h-14 max-w-2xl items-center gap-3 rounded-2xl border bg-card px-4">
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
          <button key={o} onClick={() => onChange(o === 'All' ? '' : o)} className={cn('relative rounded-full border px-4 py-1.5 text-sm font-medium transition-colors', active ? 'border-transparent text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground')}>
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            <span className="relative">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="col-span-full rounded-2xl border border-dashed border-border bg-card p-12 text-center">
      <p className="font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
