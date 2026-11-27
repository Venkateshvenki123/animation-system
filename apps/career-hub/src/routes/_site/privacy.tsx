import { createFileRoute } from '@tanstack/react-router';
import { FileText } from 'lucide-react';
import { Page, Reveal } from '../../components/motion';
import { PageHero } from '../../components/PageBits';

export const Route = createFileRoute('/_site/privacy')({
  head: () => ({ meta: [{ title: 'Privacy Policy — CareerHub' }] }),
  component: () => (
    <Page>
      <PageHero eyebrow="Legal" icon={<FileText className="h-4 w-4" />} tone="from-slate-50 via-white to-indigo-50" title="Privacy Policy" subtitle="Last updated November 2026" />
      <Reveal className="container mx-auto max-w-3xl px-4 leading-relaxed text-muted-foreground">We collect only what's needed to run CareerHub: your name and email when you sign in, the applications and course requests you submit, and newsletter or contact details you choose to share. We never sell your data. You can ask us to delete your account and data at any time by contacting us.</Reveal>
    </Page>
  ),
});
