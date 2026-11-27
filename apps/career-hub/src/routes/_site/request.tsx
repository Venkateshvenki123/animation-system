import { createFileRoute, Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { MessageSquarePlus } from 'lucide-react';
import { z } from 'zod';
import { Page } from '../../components/motion';
import { PageHero } from '../../components/PageBits';
import { RequestForm } from '../../components/RequestForm';

export const Route = createFileRoute('/_site/request')({
  validateSearch: z.object({ type: z.enum(['Course', 'Internship']).optional(), title: z.string().optional(), category: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Request a Course or Internship — CareerHub' }] }),
  component: RequestPage,
});

function RequestPage() {
  const s = Route.useSearch();
  return (
    <Page>
      <PageHero eyebrow="Request" icon={<MessageSquarePlus className="h-4 w-4" />} title={<>Can't find it? <span className="text-primary">Ask for it.</span></>} subtitle="Tell us the course or internship you need. No account required — you'll get a tracking code to follow up." />
      <div className="container mx-auto grid gap-8 px-4 pb-20 lg:grid-cols-[1.6fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rounded-3xl border border-border bg-card p-6 md:p-8">
          <RequestForm initial={{ type: s.type ?? 'Course', title: s.title ?? '', category: s.category ?? '' }} />
        </motion.div>
        <motion.aside initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }} className="space-y-4">
          {[['01', 'Submit', 'Share what you need in as much detail as you can.'], ['02', 'We review', 'Our team reads every request, and may ask a clarifying question.'], ['03', 'Track & reply', 'Use your code + email to see status and answer questions.']].map(([n, t, d]) => (
            <div key={n} className="rounded-2xl border border-border bg-card p-5"><p className="font-mono text-xs text-primary">{n}</p><p className="mt-1 font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
          ))}
          <Link to="/track-request" className="block rounded-2xl border border-primary/30 bg-primary/5 p-5 text-sm font-semibold text-primary hover:bg-primary/10">Already have a code? Track your request →</Link>
        </motion.aside>
      </div>
    </Page>
  );
}
