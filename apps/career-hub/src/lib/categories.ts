import { BarChart3, Briefcase, Bug, Code2, HeartPulse, Landmark, Megaphone, Users, type LucideIcon } from 'lucide-react';

export const CATEGORIES: { name: string; icon: LucideIcon; tint: string; blurb: string }[] = [
  { name: 'IT & Software', icon: Code2, tint: 'from-blue-500/15 to-indigo-500/10 text-blue-600', blurb: 'Development, cloud & DevOps' },
  { name: 'Finance & Accounting', icon: Landmark, tint: 'from-emerald-500/15 to-teal-500/10 text-emerald-600', blurb: 'Analysis, audit & taxation' },
  { name: 'HR & Recruitment', icon: Users, tint: 'from-pink-500/15 to-rose-500/10 text-pink-600', blurb: 'Talent, people & culture' },
  { name: 'Healthcare & RCM', icon: HeartPulse, tint: 'from-red-500/15 to-orange-500/10 text-red-600', blurb: 'Billing, coding & AR' },
  { name: 'Data Analytics', icon: BarChart3, tint: 'from-violet-500/15 to-purple-500/10 text-violet-600', blurb: 'SQL, BI & visualization' },
  { name: 'Software Testing', icon: Bug, tint: 'from-amber-500/15 to-yellow-500/10 text-amber-600', blurb: 'Manual & automation QA' },
  { name: 'Digital Marketing', icon: Megaphone, tint: 'from-fuchsia-500/15 to-pink-500/10 text-fuchsia-600', blurb: 'SEO, ads & content' },
  { name: 'Business Operations', icon: Briefcase, tint: 'from-sky-500/15 to-cyan-500/10 text-sky-600', blurb: 'Ops, supply chain & admin' },
];

export const categoryMeta = (name: string) => CATEGORIES.find(c => c.name === name) ?? CATEGORIES[0];

export const COURSE_GRADIENTS: Record<string, string> = {
  'IT & Software': 'from-blue-500 via-indigo-500 to-violet-500',
  'Finance & Accounting': 'from-emerald-500 via-teal-500 to-cyan-500',
  'HR & Recruitment': 'from-pink-500 via-rose-500 to-orange-400',
  'Healthcare & RCM': 'from-rose-500 via-red-500 to-amber-500',
  'Data Analytics': 'from-violet-500 via-purple-500 to-fuchsia-500',
  'Software Testing': 'from-amber-500 via-orange-500 to-rose-500',
  'Digital Marketing': 'from-fuchsia-500 via-pink-500 to-rose-500',
  'Business Operations': 'from-sky-500 via-cyan-500 to-teal-500',
};

export const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('');
