import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import { Reveal } from './motion';
import { Logo } from './SiteNav';

const cols = [
  { title: 'Explore', links: [['/jobs', 'Jobs'], ['/courses', 'Courses'], ['/internships', 'Internships'], ['/resources', 'Resources']] },
  { title: 'Company', links: [['/about', 'About Us'], ['/contact', 'Contact']] },
  { title: 'Legal', links: [['/privacy', 'Privacy Policy'], ['/terms', 'Terms & Conditions']] },
] as const;
const SOCIAL = [['LinkedIn', Linkedin], ['Twitter / X', Twitter], ['Instagram', Instagram], ['GitHub', Github]] as const;

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-border">
      <Reveal className="container mx-auto grid gap-px overflow-hidden px-4 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="pb-8 lg:col-span-1 lg:pr-8">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Jobs, free courses, internships and resources — one career ecosystem.</p>
          <p className="mono-label mt-6">hello@careerhub.example</p>
        </div>
        {cols.map(c => (
          <div key={c.title} className="pb-8">
            <h4 className="mono-label mb-4">{c.title}</h4>
            <ul className="space-y-2.5">{c.links.map(([to, label]) => <li key={to}><Link to={to} className="text-sm transition-colors hover:text-primary">{label}</Link></li>)}</ul>
          </div>
        ))}
        <div className="pb-8">
          <h4 className="mono-label mb-4">Social</h4>
          <ul className="space-y-2.5">{SOCIAL.map(([label, Icon]) => <li key={label}><a href="#" className="group flex items-center gap-2 text-sm hover:text-primary"><Icon className="h-3.5 w-3.5" />{label}<ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" /></a></li>)}</ul>
        </div>
      </Reveal>
      <div className="group overflow-hidden border-t border-border px-2">
        <p className="select-none whitespace-nowrap text-center text-[17vw] font-bold leading-[0.85] tracking-tighter text-white/[0.04] transition-colors duration-700 group-hover:text-primary/80">career/hub</p>
      </div>
      <div className="container mx-auto flex justify-between px-4 py-5 font-mono text-[11px] text-muted-foreground"><span>© 2026 CAREERHUB</span><span>BUILT FOR GROWTH</span></div>
    </footer>
  );
}
