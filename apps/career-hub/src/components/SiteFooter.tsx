import { Link } from '@tanstack/react-router';
import { Github, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import { Reveal } from './motion';
import { Logo } from './SiteNav';

const cols = [
  { title: 'Explore', links: [['/jobs', 'Jobs'], ['/courses', 'Courses'], ['/internships', 'Internships'], ['/resources', 'Resources']] },
  { title: 'Company', links: [['/about', 'About Us'], ['/contact', 'Contact'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms & Conditions']] },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t bg-gradient-to-b from-white to-secondary/60">
      <Reveal variant="blur" className="container mx-auto grid gap-10 px-4 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Jobs, free courses, internships and learning resources — everything you need to grow your career, in one place.</p>
          <div className="mt-5 flex gap-2">
            {[Linkedin, Twitter, Instagram, Github].map((Icon, i) => (
              <a key={i} href="#" aria-label="Social link" className="btn-press grid h-9 w-9 place-items-center rounded-full border bg-white text-muted-foreground hover:border-primary/40 hover:text-primary"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>
        {cols.map(c => (
          <div key={c.title}>
            <h4 className="mb-4 text-sm font-bold">{c.title}</h4>
            <ul className="space-y-2.5">
              {c.links.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-sm text-muted-foreground transition-colors hover:text-primary">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="mb-4 text-sm font-bold">Contact</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-primary" /> hello@careerhub.example</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> +91 00000 00000</li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-primary" /> India</li>
          </ul>
        </div>
      </Reveal>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">© {2026} CareerHub. All rights reserved.</div>
    </footer>
  );
}
