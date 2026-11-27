import { Link, useRouteContext } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { loginWithRedirect } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { cn } from '@project/components/lib/utils';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/courses', label: 'Courses' },
  { to: '/internships', label: 'Internships' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2">
      <motion.span
        initial={{ rotate: -20, scale: 0.6, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="grid h-9 w-9 place-items-center rounded-xl bg-brand-gradient text-white shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:rotate-6"
      >
        <GraduationCap className="h-5 w-5" />
      </motion.span>
      <span className="text-lg font-extrabold tracking-tight">Career<span className="text-gradient">Hub</span></span>
    </Link>
  );
}

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { user } = useRouteContext({ from: '__root__' });
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 transition-all duration-500', scrolled || open ? 'glass py-2' : 'bg-transparent py-4')}>
      <div className="container mx-auto flex items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center lg:flex">
          {NAV.map(n => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === '/' }}
              className="nav-underline px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Button asChild className="btn-press rounded-full bg-brand-gradient shadow-lg shadow-primary/25"><Link to="/dashboard">My Dashboard</Link></Button>
          ) : (
            <>
              <Button variant="ghost" className="rounded-full" onClick={() => loginWithRedirect()}>Login</Button>
              <Button className="btn-press rounded-full bg-brand-gradient shadow-lg shadow-primary/25" onClick={() => loginWithRedirect({ redirectUrl: '/dashboard' })}>Get Started</Button>
            </>
          )}
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-xl border bg-white/70 lg:hidden" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={open ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden lg:hidden">
            <motion.div className="container mx-auto flex flex-col gap-1 px-4 pb-4 pt-2" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }}>
              {NAV.map(n => (
                <motion.div key={n.to} variants={{ h: { opacity: 0, x: -12 }, s: { opacity: 1, x: 0 } }}>
                  <Link to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === '/' }} className="block rounded-lg px-3 py-2.5 font-medium data-[status=active]:bg-secondary data-[status=active]:text-primary">{n.label}</Link>
                </motion.div>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                {user ? <Button asChild className="col-span-2 bg-brand-gradient"><Link to="/dashboard" onClick={() => setOpen(false)}>My Dashboard</Link></Button> : <>
                  <Button variant="outline" onClick={() => loginWithRedirect()}>Login</Button>
                  <Button className="bg-brand-gradient" onClick={() => loginWithRedirect({ redirectUrl: '/dashboard' })}>Get Started</Button>
                </>}
              </div>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
