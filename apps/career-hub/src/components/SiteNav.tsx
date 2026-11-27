import { Link, useRouteContext, useRouterState } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Command as CmdIcon, Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { loginWithRedirect } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { openCommandPalette } from './CommandPalette';
import { Magnetic } from './motion';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/courses', label: 'Courses' },
  { to: '/internships', label: 'Internships' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="CareerHub home">
      <span className="relative grid h-8 w-8 place-items-center">
        <motion.span className="absolute inset-0 rounded-lg border border-primary" initial={{ rotate: 45, scale: 0.4, opacity: 0 }} animate={{ rotate: 45, scale: 0.78, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} />
        <motion.span className="absolute h-3 w-3 rounded-sm bg-primary transition-transform duration-500 group-hover:rotate-90" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.25, type: 'spring' }} />
      </span>
      {!compact && <span className="text-base font-bold tracking-tight">career<span className="text-lime">/</span>hub</span>}
    </Link>
  );
}

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path.startsWith(to));

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const { user } = useRouteContext({ from: '__root__' });
  const path = useRouterState({ select: s => s.location.pathname });
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  return (
    <>
      <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <motion.nav initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 24 }}
          className="glass-pill flex w-full max-w-6xl items-center justify-between gap-3 rounded-full py-1.5 pl-4 pr-1.5">
          <Logo />
          <div className="hidden items-center lg:flex">
            {NAV.map(n => (
              <Link key={n.to} to={n.to} className={cn('relative rounded-full px-3.5 py-2 text-sm transition-colors', isActive(path, n.to) ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
                {isActive(path, n.to) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{n.label}</span>
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={openCommandPalette} className="hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-white/25 hover:text-foreground md:flex">
              <Search className="h-3.5 w-3.5" />Search<kbd className="flex items-center gap-0.5 rounded bg-white/5 px-1.5 font-mono text-[10px]"><CmdIcon className="h-2.5 w-2.5" />K</kbd>
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-press hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:block">Dashboard</Link>
            ) : (
              <>
                <button onClick={() => loginWithRedirect()} className="hidden rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">Login</button>
                <Magnetic className="hidden sm:block"><button onClick={() => loginWithRedirect({ redirectUrl: '/dashboard' })} className="btn-press rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Get Started</button></Magnetic>
              </>
            )}
            <button onClick={openCommandPalette} className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground md:hidden" aria-label="Search"><Search className="h-4 w-4" /></button>
            <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-full bg-white/5 lg:hidden" aria-label="Open menu"><Menu className="h-4 w-4" /></button>
          </div>
        </motion.nav>
      </header>
      <AnimatePresence>{open && <MobileMenu path={path} user={!!user} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function MobileMenu({ path, user, onClose }: { path: string; user: boolean; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex flex-col bg-background px-6 pb-8 pt-6 lg:hidden" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
      drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.4, bottom: 0 }} onDragEnd={(_, i) => i.offset.y < -80 && onClose()}>
      <div className="flex items-center justify-between"><Logo /><button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border border-border" aria-label="Close menu"><X className="h-4 w-4" /></button></div>
      <nav className="mt-12 flex flex-col">
        {NAV.map((n, i) => (
          <div key={n.to} className="overflow-hidden border-b border-border">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
              <Link to={n.to} onClick={onClose} className={cn('flex items-baseline gap-4 py-4 text-3xl font-bold', isActive(path, n.to) ? 'text-primary' : 'text-foreground')}>
                <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>{n.label}<ArrowUpRight className="ml-auto h-5 w-5 self-center text-muted-foreground" />
              </Link>
            </motion.div>
          </div>
        ))}
      </nav>
      <div className="mt-auto grid gap-2">
        {user ? <Link to="/dashboard" onClick={onClose} className="rounded-full bg-primary py-3 text-center font-semibold text-primary-foreground">Dashboard</Link> : <>
          <button onClick={() => loginWithRedirect({ redirectUrl: '/dashboard' })} className="rounded-full bg-primary py-3 font-semibold text-primary-foreground">Get Started</button>
          <button onClick={() => loginWithRedirect()} className="rounded-full border border-border py-3">Login</button>
        </>}
      </div>
    </motion.div>
  );
}
