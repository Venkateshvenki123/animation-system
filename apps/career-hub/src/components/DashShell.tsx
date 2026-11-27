import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { logout } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { Logo } from './SiteNav';

export type DashNavItem = { key: string; label: string; icon: LucideIcon; badge?: number };

export function DashShell({ items, active, onSelect, title, user, children, footer }: {
  items: DashNavItem[]; active: string; onSelect: (k: string) => void; title: string; user: { name: string; email: string }; children: ReactNode; footer?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex min-h-screen bg-muted/40">
      <motion.aside animate={{ width: collapsed ? 76 : 256 }} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="sticky top-0 hidden h-screen shrink-0 flex-col border-r bg-white md:flex">
        <div className="flex h-16 items-center justify-between px-4">
          <AnimatePresence initial={false}>{!collapsed && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Logo /></motion.div>}</AnimatePresence>
          <button onClick={() => setCollapsed(c => !c)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted" aria-label="Toggle sidebar">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {items.map(it => <NavBtn key={it.key} it={it} active={active === it.key} collapsed={collapsed} onClick={() => onSelect(it.key)} />)}
        </nav>
        <div className="space-y-1 border-t p-3">
          {footer}
          <button onClick={() => logout()} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><LogOut className="h-4 w-4 shrink-0" />{!collapsed && 'Sign out'}</button>
        </div>
      </motion.aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white/80 px-4 backdrop-blur-xl md:px-8">
          <h1 className="text-lg font-bold">{title}</h1>
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden text-sm text-muted-foreground hover:text-primary sm:block">Back to site</Link>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-white" title={user.email}>{(user.name || user.email)[0]?.toUpperCase()}</div>
          </div>
        </header>
        <div className="flex gap-1 overflow-x-auto border-b bg-white px-3 py-2 md:hidden">
          {items.map(it => <button key={it.key} onClick={() => onSelect(it.key)} className={cn('whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium', active === it.key ? 'bg-primary text-white' : 'text-muted-foreground')}>{it.label}</button>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="p-4 md:p-8">{children}</motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function NavBtn({ it, active, collapsed, onClick }: { it: DashNavItem; active: boolean; collapsed: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} title={it.label} className={cn('relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors', active ? 'text-primary' : 'text-muted-foreground hover:text-foreground')}>
      {active && <motion.span layoutId="dash-active" className="absolute inset-0 rounded-xl bg-secondary" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      <it.icon className="relative h-4 w-4 shrink-0" />
      {!collapsed && <span className="relative flex-1 text-left">{it.label}</span>}
      {!!it.badge && <span className={cn('relative grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white', collapsed && 'absolute right-1 top-1 h-4 min-w-4')}>{it.badge}</span>}
    </button>
  );
}

export function StatCard({ label, value, icon: Icon, tone, children }: { label: string; value: ReactNode; icon: LucideIcon; tone: string; children?: ReactNode }) {
  return (
    <div className="card-lift h-full rounded-2xl border bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tone)}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight">{value}</p>
      {children}
    </div>
  );
}

const statusTone: Record<string, string> = {
  Applied: 'bg-blue-50 text-blue-700 border-blue-200', 'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200', Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200', Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={status} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }}
        className={cn('inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold', statusTone[status] ?? 'bg-muted')}>{status}</motion.span>
    </AnimatePresence>
  );
}
