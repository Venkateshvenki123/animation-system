import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Bell, BookOpen, Briefcase, ChevronDown, FileText, Inbox, LogOut, PanelLeftClose, PanelLeftOpen, Plus, Rocket, Search, Settings, Users, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { logout } from 'zitejs/auth';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { cn } from '@project/components/lib/utils';
import { inboxQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';
import { Logo } from '../SiteNav';

type Item = { to: string; label: string; icon: LucideIcon; badge?: number };

export function AdminShell({ user, children }: { user: { name: string; email: string }; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const path = useRouterState({ select: s => s.location.pathname });
  const { data: inbox = [] } = useQuery(inboxQuery);
  const pending = inbox.filter(r => r.status === 'Pending').length;
  const items: Item[] = [
    { to: '/admin/dashboard', label: 'Overview', icon: BarChart3 },
    { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { to: '/admin/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/admin/internships', label: 'Manage Internships', icon: Rocket },
    { to: '/admin/resources', label: 'Career Resources', icon: FileText },
    { to: '/admin/requests', label: 'User Requests', icon: Inbox, badge: pending },
    { to: '/admin/people', label: 'Users & Subscribers', icon: Users },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];
  return (
    <div className="dark flex min-h-screen bg-[#050505] text-foreground">
      <motion.aside animate={{ width: collapsed ? 72 : 252 }} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#232329] bg-[#08080A] md:flex">
        <div className="flex h-16 items-center justify-between px-4">
          {!collapsed && <span className="flex items-center gap-2"><Logo compact /><span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Admin</span></span>}
          <button onClick={() => setCollapsed(c => !c)} className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-white/5" aria-label="Toggle sidebar">{collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}</button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">{items.map(it => <NavLink key={it.to} it={it} active={path.startsWith(it.to)} collapsed={collapsed} />)}</nav>
        <div className="border-t border-[#232329] p-3">
          <button onClick={() => logout({ returnTo: '/admin/login' })} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"><LogOut className="h-4 w-4 shrink-0" />{!collapsed && 'Logout'}</button>
        </div>
      </motion.aside>
      <div className="min-w-0 flex-1">
        <TopBar user={user} inbox={inbox} />
        <div className="flex gap-1 overflow-x-auto border-b border-[#232329] bg-[#08080A] px-3 py-2 md:hidden">
          {items.map(it => <Link key={it.to} to={it.to} className={cn('whitespace-nowrap rounded-full px-3 py-1.5 text-sm', path.startsWith(it.to) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>{it.label}{!!it.badge && ` (${it.badge})`}</Link>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.main key={path} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }} className="p-4 md:p-8">{children}</motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}

function NavLink({ it, active, collapsed }: { it: Item; active: boolean; collapsed: boolean }) {
  return (
    <Link to={it.to} className={cn('group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors', active ? 'bg-white/[0.05] text-foreground' : 'text-muted-foreground hover:bg-white/[0.03] hover:text-foreground')}>
      {active && <motion.span layoutId="admin-active" className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      <it.icon className={cn('h-4 w-4 shrink-0', active && 'text-primary')} />
      {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
      {!!it.badge && <motion.span key={it.badge} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className={cn('grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] font-bold text-primary-foreground', collapsed && 'absolute right-1 top-1 h-4 min-w-4')}>{it.badge}</motion.span>}
      {collapsed && <span className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-md border border-[#232329] bg-[#0E0E11] px-2 py-1 font-mono text-[11px] opacity-0 transition-opacity group-hover:opacity-100">{it.label}</span>}
    </Link>
  );
}

type InboxRow = { id: string; code: string; title: string; status: string; userReplied: boolean; name: string; submittedAt: string };

function TopBar({ user, inbox }: { user: { name: string; email: string }; inbox: InboxRow[] }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const alerts = inbox.filter(r => r.status === 'Pending' || r.userReplied);
  const seen = useRef<number | null>(null);
  useEffect(() => {
    if (seen.current !== null && alerts.length > seen.current) toast('New activity in User Requests', { description: alerts[0]?.title, action: { label: 'Open', onClick: () => navigate({ to: '/admin/requests' }) } });
    seen.current = alerts.length;
  }, [alerts.length]);
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-[#232329] bg-[#050505]/80 px-4 backdrop-blur-xl md:px-8">
      <form onSubmit={e => { e.preventDefault(); navigate({ to: '/admin/requests', search: { q } }); }} className="flex h-9 max-w-md flex-1 items-center gap-2 rounded-lg border border-[#232329] bg-[#0E0E11] px-3 focus-within:border-primary/50">
        <Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search requests by name or topic…" className="flex-1 bg-transparent text-sm outline-none" />
      </form>
      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="btn-press flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Quick Add</span><ChevronDown className="h-3.5 w-3.5" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="border-[#232329] bg-[#0E0E11]">
            {([['/admin/courses', 'Course', BookOpen], ['/admin/jobs', 'Job', Briefcase], ['/admin/internships', 'Internship', Rocket], ['/admin/resources', 'Resource', FileText]] as const).map(([to, l, I]) => (
              <DropdownMenuItem key={to} onClick={() => navigate({ to, search: { new: true } })}><I className="mr-2 h-4 w-4" />{l}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger className="relative grid h-9 w-9 place-items-center rounded-lg border border-[#232329] text-muted-foreground hover:text-foreground" aria-label="Notifications">
            <Bell className="h-4 w-4" />{!!alerts.length && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 font-mono text-[9px] font-bold text-primary-foreground">{alerts.length}</span>}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 border-[#232329] bg-[#0E0E11] p-0">
            <p className="border-b border-[#232329] px-4 py-3 text-sm font-semibold">Needs attention</p>
            <div className="max-h-80 overflow-y-auto">
              {alerts.slice(0, 12).map(r => (
                <Link key={r.id} to="/admin/requests" search={{ open: r.id }} className="block border-b border-[#232329] px-4 py-3 last:border-0 hover:bg-white/[0.03]">
                  <p className="truncate text-sm">{r.title}</p><p className="text-xs text-muted-foreground">{r.code} · {r.name} · {r.userReplied ? <span className="text-primary">User replied</span> : 'New request'} · {fmtDate(r.submittedAt)}</p>
                </Link>
              ))}
              {!alerts.length && <p className="px-4 py-6 text-center text-sm text-muted-foreground">All caught up.</p>}
            </div>
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger className="grid h-9 w-9 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground">{(user.name || user.email)[0]?.toUpperCase()}</DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="border-[#232329] bg-[#0E0E11]">
            <DropdownMenuLabel className="font-normal"><p className="text-sm">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate({ to: '/admin/settings' })}><Settings className="mr-2 h-4 w-4" />Settings</DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open('/', '_blank')}><Rocket className="mr-2 h-4 w-4" />View public site</DropdownMenuItem>
            <DropdownMenuItem onClick={() => logout({ returnTo: '/admin/login' })}><LogOut className="mr-2 h-4 w-4" />Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
