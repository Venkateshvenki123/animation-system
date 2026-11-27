import { createFileRoute, Link } from '@tanstack/react-router';
import { Compass, Heart, Lightbulb, Users } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Page, Reveal, Stagger, StaggerItem } from '../../components/motion';
import { PageHero } from '../../components/PageBits';

export const Route = createFileRoute('/_site/about')({
  head: () => ({ meta: [{ title: 'About Us — CareerHub' }] }),
  component: About,
});

const VALUES = [
  { icon: Compass, title: 'Clarity', text: 'Opportunities and learning paths that are easy to find and compare.' },
  { icon: Heart, title: 'Access', text: 'Free courses and resources so cost never blocks growth.' },
  { icon: Lightbulb, title: 'Relevance', text: 'Content shaped around the skills employers hire for today.' },
  { icon: Users, title: 'Community', text: 'Built for students, freshers and career-switchers alike.' },
];

function About() {
  return (
    <Page>
      <PageHero eyebrow="About us" icon={<Users className="h-4 w-4" />} tone="from-indigo-50 via-white to-violet-50" title={<>Helping people <span className="text-gradient">grow careers</span></>} subtitle="CareerHub brings jobs, courses, internships and learning resources together so you can plan your next step with confidence." />
      <div className="container mx-auto px-4">
        <Reveal variant="left" className="max-w-3xl text-lg leading-relaxed text-muted-foreground">
          Searching for work and building skills usually means juggling a dozen sites. We put it all in one place — discover openings, enroll in free courses, find internships before deadlines pass, and download the templates and notes that help you stand out.
        </Reveal>
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(v => (
            <StaggerItem key={v.title}><div className="card-lift h-full rounded-2xl border bg-white p-6"><v.icon className="h-7 w-7 text-primary" /><h3 className="mt-4 font-bold">{v.title}</h3><p className="mt-1 text-sm text-muted-foreground">{v.text}</p></div></StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-14 text-center"><Button asChild size="lg" className="btn-press rounded-full bg-brand-gradient"><Link to="/jobs">Start exploring</Link></Button></Reveal>
      </div>
    </Page>
  );
}
