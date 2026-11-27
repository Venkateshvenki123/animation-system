import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, BookOpen, Briefcase, ClipboardCheck, Download, GraduationCap, Hourglass, LayoutDashboard, Loader2, Mail, Rocket, ShieldAlert } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@project/components/ui/button';
import { DashShell, StatCard } from '../../components/DashShell';
import { CountUp, Shimmer } from '../../components/motion';
import { AdminApplications, AdminRequests } from '../../components/admin/AdminTables';
import { claimAdmin, type getAdminOverview } from '../../lib/admin.functions';
import { adminAccessQuery, adminOverviewQuery, courseRequestsQuery } from '../../lib/queries';

const TABS = ['overview', 'requests', 'applications'] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute('/_app/admin')({
  validateSearch: z.object({ tab: z.enum(TABS).optional() }),
  head: () => ({ meta: [{ title: 'Admin — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(adminAccessQuery),
  pendingComponent: () => <div className="grid gap-4 p-8 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Shimmer key={i} className="h-32" />)}</div>,
  component: AdminGate,
});

function AdminGate() {
  const { data: access } = useSuspenseQuery(adminAccessQuery);
  const qc = useQueryClient();
  const claim = useMutation({ mutationFn: () => claimAdmin(), onSuccess: () => { toast.success('You are now an admin'); return qc.invalidateQueries({ queryKey: ['admins'] }); }, onError: e => toast.error(e.message) });
  if (access.isAdmin) return <Admin />;
  return (
    <div className="grid min-h-screen place-items-center bg-background p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md rounded-3xl border bg-card p-8 text-center shadow-xl">
        <ShieldAlert className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-xl font-bold">{access.canClaim ? 'Set up the admin account' : 'Admins only'}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{access.canClaim ? 'No admin exists yet. Claim admin access to manage course requests and applications.' : "Your account doesn't have admin access."}</p>
        <div className="mt-6 flex justify-center gap-2">
          {access.canClaim && <Button className="rounded-full bg-primary text-primary-foreground" disabled={claim.isPending} onClick={() => claim.mutate()}>{claim.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Claim admin access</Button>}
          <Button variant="outline" className="rounded-full" asChild><Link to="/dashboard">My dashboard</Link></Button>
        </div>
      </motion.div>
    </div>
  );
}

function Admin() {
  const { user } = Route.useRouteContext();
  const tab: Tab = Route.useSearch().tab ?? 'overview';
  const navigate = Route.useNavigate();
  const { data: overview } = useQuery(adminOverviewQuery);
  const { data: requests } = useQuery(courseRequestsQuery);
  const items = [
    { key: 'overview', label: 'Analytics', icon: LayoutDashboard },
    { key: 'requests', label: 'Course Requests', icon: ClipboardCheck, badge: requests?.filter(r => r.status === 'Pending').length },
    { key: 'applications', label: 'Applications', icon: Briefcase },
  ];
  const footer = <Link to="/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><GraduationCap className="h-4 w-4" />My dashboard</Link>;
  return (
    <DashShell items={items} active={tab} onSelect={k => navigate({ search: { tab: k as Tab } })} title="Admin dashboard" user={user} footer={footer}>
      {tab === 'overview' && (overview ? <Analytics data={overview} /> : <Skeletons />)}
      {tab === 'requests' && (requests ? <AdminRequests rows={requests} /> : <Skeletons />)}
      {tab === 'applications' && (overview ? <AdminApplications rows={overview.applications} /> : <Skeletons />)}
    </DashShell>
  );
}

const Skeletons = () => <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-32" />)}</div>;

type Overview = Awaited<ReturnType<typeof getAdminOverview>>;

function Analytics({ data }: { data: Overview }) {
  const c = data.counts;
  const cards = [
    { label: 'Jobs', v: c.jobs, icon: Briefcase, tone: 'bg-sky-400/10 text-sky-400' },
    { label: 'Courses', v: c.courses, icon: BookOpen, tone: 'bg-sky-400/10 text-sky-400' },
    { label: 'Internships', v: c.internships, icon: Rocket, tone: 'bg-primary/10 text-primary' },
    { label: 'Applications', v: c.applications, icon: BarChart3, tone: 'bg-sky-400/10 text-sky-400' },
    { label: 'Pending requests', v: c.pending, icon: Hourglass, tone: 'bg-sky-400/10 text-sky-400' },
    { label: 'Subscribers', v: c.subscribers, icon: Mail, tone: 'bg-sky-400/10 text-sky-400' },
    { label: 'Resource downloads', v: c.downloads, icon: Download, tone: 'bg-sky-400/10 text-sky-400' },
  ];
  return (
    <div className="space-y-6">
      <motion.div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.06 } } }}>
        {cards.map(s => <motion.div key={s.label} variants={{ h: { opacity: 0, y: 16, scale: 0.97 }, s: { opacity: 1, y: 0, scale: 1 } }}><StatCard label={s.label} value={<CountUp value={s.v} />} icon={s.icon} tone={s.tone} /></motion.div>)}
      </motion.div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <ChartCard title="Activity — last 14 days">
          <AreaChart data={data.trend}>
            <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.35} /><stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={28} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid hsl(var(--border))' }} />
            <Area type="monotone" dataKey="applications" name="Applications" stroke="hsl(var(--chart-1))" fill="url(#ga)" strokeWidth={2.5} animationDuration={1200} />
            <Area type="monotone" dataKey="requests" name="Course requests" stroke="hsl(var(--chart-3))" fill="transparent" strokeWidth={2} animationDuration={1400} />
          </AreaChart>
        </ChartCard>
        <ChartCard title="Jobs by category">
          <BarChart data={data.byCategory} layout="vertical" margin={{ left: 10 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ borderRadius: 12 }} />
            <Bar dataKey="value" name="Jobs" fill="hsl(var(--chart-2))" radius={[0, 6, 6, 0]} animationDuration={1000} />
          </BarChart>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactElement }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-2xl border bg-card p-5">
      <h3 className="mb-4 font-bold">{title}</h3>
      <div className="h-72"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </motion.div>
  );
}
