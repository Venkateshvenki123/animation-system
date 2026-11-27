import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BookOpen, Briefcase, LayoutDashboard, Shield, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Slider } from '@project/components/ui/slider';
import { cn } from '@project/components/lib/utils';
import { DashShell, StatCard, StatusBadge } from '../../components/DashShell';
import { CountUp, Shimmer } from '../../components/motion';
import { EmptyState } from '../../components/PageBits';
import { adminAccessQuery, dashboardQuery } from '../../lib/queries';
import { type getMyDashboard, markNotificationsRead, updateProgress } from '../../lib/user.functions';

const TABS = ['overview', 'applications', 'courses', 'notifications'] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute('/_app/dashboard')({
  validateSearch: z.object({ tab: z.enum(TABS).optional() }),
  head: () => ({ meta: [{ title: 'My Dashboard — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(dashboardQuery),
  pendingComponent: () => <div className="grid gap-4 p-8 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Shimmer key={i} className="h-32" />)}</div>,
  component: Dashboard,
});

type Data = Awaited<ReturnType<typeof getMyDashboard>>;
const fmt = (d: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const { data: access } = useQuery(adminAccessQuery);
  const { user } = Route.useRouteContext();
  const tab: Tab = Route.useSearch().tab ?? 'overview';
  const navigate = Route.useNavigate();
  const unread = data.notifications.filter(n => !n.read).length;
  const items = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'applications', label: 'Applications', icon: Briefcase, badge: data.applications.length },
    { key: 'courses', label: 'My Courses', icon: BookOpen },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unread },
  ];
  const adminLink = (access?.isAdmin || access?.canClaim) && (
    <Link to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><Shield className="h-4 w-4" />Admin</Link>
  );
  return (
    <DashShell items={items} active={tab} onSelect={k => navigate({ search: { tab: k as Tab } })} title={`Welcome back${user.firstName ? `, ${user.firstName}` : ''}`} user={user} footer={adminLink}>
      {tab === 'overview' && <Overview data={data} />}
      {tab === 'applications' && <Applications data={data} />}
      {tab === 'courses' && <Courses data={data} />}
      {tab === 'notifications' && <Notifications data={data} />}
    </DashShell>
  );
}

function Overview({ data }: { data: Data }) {
  const approved = data.courses.filter(c => c.status === 'Approved');
  const avg = approved.length ? Math.round(approved.reduce((s, c) => s + c.progress, 0) / approved.length) : 0;
  const shortlisted = data.applications.filter(a => a.status === 'Shortlisted').length;
  return (
    <div className="space-y-6">
      <motion.div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08 } } }}>
        {[
          { label: 'Applications', v: data.applications.length, icon: Briefcase, tone: 'bg-blue-50 text-blue-600' },
          { label: 'Shortlisted', v: shortlisted, icon: TrendingUp, tone: 'bg-emerald-50 text-emerald-600' },
          { label: 'Enrolled courses', v: approved.length, icon: BookOpen, tone: 'bg-violet-50 text-violet-600' },
          { label: 'Avg. progress', v: avg, icon: TrendingUp, tone: 'bg-amber-50 text-amber-600', suffix: '%' },
        ].map(s => (
          <motion.div key={s.label} variants={{ h: { opacity: 0, y: 16 }, s: { opacity: 1, y: 0 } }}>
            <StatCard label={s.label} value={<CountUp value={s.v} suffix={s.suffix} />} icon={s.icon} tone={s.tone} />
          </motion.div>
        ))}
      </motion.div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recent applications">{data.applications.slice(0, 5).map(a => <Row key={a.id} title={a.title} sub={`${a.kind} · ${fmt(a.appliedAt)}`} right={<StatusBadge status={a.status} />} />)}{!data.applications.length && <Empty text="No applications yet." to="/jobs" cta="Browse jobs" />}</Panel>
        <Panel title="Learning progress">{approved.slice(0, 5).map(c => <ProgressRow key={c.id} title={c.title} value={c.progress} />)}{!approved.length && <Empty text="No enrolled courses yet." to="/courses" cta="Explore courses" />}</Panel>
      </div>
    </div>
  );
}

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="rounded-2xl border bg-white p-5"><h3 className="mb-3 font-bold">{title}</h3><div className="divide-y">{children}</div></div>;
const Row = ({ title, sub, right }: { title: string; sub: string; right: React.ReactNode }) => <div className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{title}</p><p className="text-xs text-muted-foreground">{sub}</p></div>{right}</div>;
const Empty = ({ text, to, cta }: { text: string; to: '/jobs' | '/courses'; cta: string }) => <div className="py-6 text-center text-sm text-muted-foreground">{text} <Link to={to} className="font-semibold text-primary">{cta}</Link></div>;

function ProgressRow({ title, value }: { title: string; value: number }) {
  return (
    <div className="py-3">
      <div className="mb-1.5 flex justify-between text-sm"><span className="truncate font-semibold">{title}</span><span className="text-muted-foreground">{value}%</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary"><motion.div className="h-full rounded-full bg-brand-gradient" initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} /></div>
    </div>
  );
}

function Applications({ data }: { data: Data }) {
  if (!data.applications.length) return <EmptyState title="No applications yet" text="Apply to jobs and internships to track them here." action={<Button asChild className="rounded-full"><Link to="/jobs">Browse jobs</Link></Button>} />;
  return (
    <div className="overflow-hidden rounded-2xl border bg-white">
      {data.applications.map((a, i) => (
        <motion.div key={a.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center justify-between gap-3 border-b px-5 py-4 transition-colors last:border-0 hover:bg-muted/50">
          <div className="min-w-0"><p className="truncate font-semibold">{a.title}</p><p className="text-xs text-muted-foreground">{a.kind} · Applied {fmt(a.appliedAt)}</p></div>
          <StatusBadge status={a.status} />
        </motion.div>
      ))}
    </div>
  );
}

function Courses({ data }: { data: Data }) {
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: (v: { id: string; progress: number }) => updateProgress({ data: v }),
    onSuccess: () => { toast.success('Progress saved'); return qc.invalidateQueries({ queryKey: ['applications', 'dashboard'] }); },
    onError: e => toast.error(e.message),
  });
  if (!data.courses.length) return <EmptyState title="No courses yet" text="Request enrollment in a course to start learning." action={<Button asChild className="rounded-full"><Link to="/courses">Explore courses</Link></Button>} />;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.courses.map((c, i) => (
        <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-2xl border bg-white p-5">
          <div className="flex items-start justify-between gap-2"><Link to="/courses/$id" params={{ id: c.courseId }} className="font-bold hover:text-primary">{c.title}</Link><StatusBadge status={c.status} /></div>
          {c.status === 'Approved' && <><ProgressRow title="Progress" value={c.progress} /><Slider defaultValue={[c.progress]} max={100} step={5} onValueCommit={([v]) => save.mutate({ id: c.id, progress: v })} /></>}
          {c.status === 'Pending' && <p className="mt-3 text-sm text-muted-foreground">Awaiting admin approval.</p>}
          {c.status === 'Rejected' && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">Reason: {c.reason}</p>}
        </motion.div>
      ))}
    </div>
  );
}

function Notifications({ data }: { data: Data }) {
  const qc = useQueryClient();
  const unreadIds = data.notifications.filter(n => !n.read).map(n => n.id);
  const mark = useMutation({ mutationFn: () => markNotificationsRead({ data: { ids: unreadIds.slice(0, 100) } }), onSuccess: () => qc.invalidateQueries({ queryKey: ['applications', 'dashboard'] }) });
  useEffect(() => { if (unreadIds.length) { const t = setTimeout(() => mark.mutate(), 1500); return () => clearTimeout(t); } }, [unreadIds.length]);
  if (!data.notifications.length) return <EmptyState title="You're all caught up" text="Updates about your applications and courses will appear here." />;
  return (
    <div className="space-y-3">
      <AnimatePresence>
        {data.notifications.map((n, i) => (
          <motion.div key={n.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 260, damping: 26 }}
            className={cn('flex gap-3 rounded-2xl border bg-white p-4', !n.read && 'border-primary/30 bg-secondary/40')}>
            <span className={cn('mt-1 h-2.5 w-2.5 shrink-0 rounded-full', n.tone === 'Success' ? 'bg-emerald-500' : n.tone === 'Warning' ? 'bg-amber-500' : 'bg-blue-500')} />
            <div className="min-w-0 flex-1"><p className="font-semibold">{n.title}</p><p className="text-sm text-muted-foreground">{n.message}</p><p className="mt-1 text-xs text-muted-foreground">{fmt(n.createdAt)}</p></div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
