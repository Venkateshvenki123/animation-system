import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BookOpen, Briefcase, Download, Hourglass, Rocket, ThumbsUp } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ReactElement } from 'react';
import { StatCard } from '../../components/DashShell';
import { CountUp, Shimmer } from '../../components/motion';
import { adminOverviewQuery } from '../../lib/queries';

export const Route = createFileRoute('/admin/dashboard')({ component: Overview });

const tip = { contentStyle: { background: '#0E0E11', border: '1px solid #232329', borderRadius: 12, fontSize: 12 }, cursor: { stroke: 'hsl(var(--primary))', strokeDasharray: '4 4' } };

function Overview() {
  const { data } = useQuery(adminOverviewQuery);
  if (!data) return <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-32" />)}</div>;
  const c = data.counts;
  const decided = c.approved + c.denied;
  const rate = decided ? Math.round((c.approved / decided) * 100) : 0;
  const cards = [
    { label: 'Total jobs', v: c.jobs, icon: Briefcase },
    { label: 'Active courses', v: c.courses, icon: BookOpen },
    { label: 'Internships', v: c.internships, icon: Rocket },
    { label: 'Downloads', v: c.downloads, icon: Download },
    { label: 'Pending requests', v: c.pendingCustom, icon: Hourglass },
  ];
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">Overview</h1><p className="text-sm text-muted-foreground">Platform activity at a glance.</p></div>
      <motion.div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.07 } } }}>
        {cards.map(s => <motion.div key={s.label} variants={{ h: { opacity: 0, y: 16, scale: 0.97 }, s: { opacity: 1, y: 0, scale: 1 } }}><StatCard label={s.label} value={<CountUp value={s.v} />} icon={s.icon} tone="bg-primary/10 text-primary" /></motion.div>)}
      </motion.div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <ChartCard title="Monthly request submissions">
          <AreaChart data={data.monthly}>
            <defs>
              <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} /><stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient>
              <filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#232329" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8a8a93' }} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8a8a93' }} tickLine={false} axisLine={false} width={28} />
            <Tooltip {...tip} />
            <Area type="monotone" dataKey="submitted" name="Submitted" stroke="hsl(var(--primary))" fill="url(#gs)" strokeWidth={2.5} filter="url(#glow)" animationDuration={1200} />
            <Area type="monotone" dataKey="approved" name="Approved" stroke="#a78bfa" fill="transparent" strokeWidth={2} filter="url(#glow)" animationDuration={1400} />
          </AreaChart>
        </ChartCard>
        <ChartCard title="Approval rate" extra={<span className="font-mono text-2xl text-primary">{rate}%</span>}>
          <PieChart>
            <Pie data={[{ name: 'Approved', value: c.approved }, { name: 'Denied', value: c.denied }, { name: 'Pending', value: c.pendingCustom }]} dataKey="value" innerRadius="62%" outerRadius="85%" paddingAngle={3} stroke="none" animationDuration={1000}>
              {['hsl(var(--primary))', '#f87171', '#fbbf24'].map(f => <Cell key={f} fill={f} />)}
            </Pie>
            <Tooltip contentStyle={tip.contentStyle} />
          </PieChart>
        </ChartCard>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Popular requested categories">
          <BarChart data={data.requestCategories} layout="vertical" margin={{ left: 10 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#8a8a93' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tip.contentStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="value" name="Requests" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} animationDuration={1000} />
          </BarChart>
        </ChartCard>
        <ChartCard title="Jobs by category">
          <BarChart data={data.byCategory} layout="vertical" margin={{ left: 10 }}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#8a8a93' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tip.contentStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="value" name="Jobs" fill="#a78bfa" radius={[0, 6, 6, 0]} animationDuration={1000} />
          </BarChart>
        </ChartCard>
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ThumbsUp className="h-3.5 w-3.5" />{c.applications} applications received · {c.subscribers} newsletter subscribers</p>
    </div>
  );
}

function ChartCard({ title, extra, children }: { title: string; extra?: ReactElement; children: ReactElement }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-2xl border border-[#232329] bg-[#0E0E11] p-5">
      <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">{title}</h3>{extra}</div>
      <div className="h-64"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
    </motion.div>
  );
}
