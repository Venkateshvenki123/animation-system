import { createFileRoute } from '@tanstack/react-router';
import { FileText } from 'lucide-react';
import { Page, Reveal } from '../../components/motion';
import { PageHero } from '../../components/PageBits';

export const Route = createFileRoute('/_site/terms')({
  head: () => ({ meta: [{ title: 'Terms & Conditions — CareerHub' }] }),
  component: () => (
    <Page>
      <PageHero eyebrow="Legal" icon={<FileText className="h-4 w-4" />} tone="from-slate-50 via-white to-indigo-50" title="Terms & Conditions" subtitle="Last updated November 2026" />
      <Reveal className="container mx-auto max-w-3xl px-4 leading-relaxed text-muted-foreground">By using CareerHub you agree to use listings and resources for personal, lawful purposes. Job and internship listings are provided by third parties and we don't guarantee outcomes. Course enrollment is subject to approval. We may update these terms; continued use means you accept the changes.</Reveal>
    </Page>
  ),
});
