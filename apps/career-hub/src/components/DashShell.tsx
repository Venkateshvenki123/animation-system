import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { logout } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { Logo } from './SiteNav';

export type DashNavItem = { key: string; label: string; icon: LucideIcon; badge?: number };

export function DashShell({ items, active, onSelect, title, user, children, footer, actions }: {
  items: DashNavItem[]; active: string; onSelect: (k: string) => void; title: string; user: { name: string; email: string }; children: ReactNode; footer?: ReactNode; actions?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex min-h-screen bg-background">
      <motion.aside animate={{ width: collapsed ? 72 : 248 }} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-[#0A0A0C] md:flex">
        <div className="flex h-16 items-center justify-between px-4">
          {!collapsed && <Logo />}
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
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-card px-4 backdrop-blur-xl md:px-8">
          <h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1>
          <div className="flex items-center gap-2 sm:gap-3">
            {actions}
            {!actions && <Link to="/" className="hidden text-sm text-muted-foreground hover:text-primary sm:block">Back to site</Link>}
            <div className="grid h-9 w-9 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground" title={user.email}>{(user.name || user.email)[0]?.toUpperCase()}</div>
          </div>
        </header>
        <div className="flex gap-1 overflow-x-auto border-b bg-card px-3 py-2 md:hidden">
          {items.map(it => <button key={it.key} onClick={() => onSelect(it.key)} className={cn('whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium', active === it.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>{it.label}</button>)}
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
    <button onClick={onClick} className={cn('group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors', active ? 'bg-white/[0.04] text-foreground' : 'text-muted-foreground hover:bg-white/[0.03] hover:text-foreground')}>
      {active && <motion.span layoutId="dash-active" className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      <it.icon className={cn('relative h-4 w-4 shrink-0', active && 'text-primary')} />
      {!collapsed && <span className="relative flex-1 text-left">{it.label}</span>}
      {!!it.badge && <span className={cn('relative grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground', collapsed && 'absolute right-1 top-1 h-4 min-w-4')}>{it.badge}</span>}
      {collapsed && <span className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 font-mono text-[11px] opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100">{it.label}</span>}
    </button>
  );
}

export function StatCard({ label, value, icon: Icon, tone, children }: { label: string; value: ReactNode; icon: LucideIcon; tone: string; children?: ReactNode }) {
  return (
    <div className="card-lift h-full rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="mono-label text-[10px]">{label}</p>
        <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tone)}><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      {children}
    </div>
  );
}

const LIME = 'border-primary/30 bg-primary/10 text-primary', CYAN = 'border-sky-400/30 bg-sky-400/10 text-sky-300', AMBER = 'border-amber-400/30 bg-amber-400/10 text-amber-300', RED = 'border-red-400/30 bg-red-400/10 text-red-300';
const statusTone: Record<string, string> = { Applied: CYAN, 'Under Review': AMBER, Shortlisted: LIME, Rejected: RED, Pending: AMBER, Approved: LIME, 'Clarification Needed': CYAN, Denied: RED, Published: LIME, Draft: 'border-zinc-500/40 bg-zinc-500/10 text-zinc-300', Closed: RED, Open: LIME, 'Closing Soon': AMBER, Course: 'border-violet-400/30 bg-violet-400/10 text-violet-300', Internship: CYAN, 'User Replied': 'border-primary/50 bg-primary/20 text-primary' };

export function StatusBadge({ status }: { status: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span key={status} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }}
        className={cn('inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider', statusTone[status] ?? 'bg-muted')}>{status}</motion.span>
    </AnimatePresence>
  );
}
