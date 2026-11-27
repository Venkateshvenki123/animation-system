import { createFileRoute } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, Mail, MessageSquare } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Textarea } from '@project/components/ui/textarea';
import { Page, Reveal } from '../../components/motion';
import { PageHero } from '../../components/PageBits';
import { sendContactMessage } from '../../lib/content.functions';

export const Route = createFileRoute('/_site/contact')({
  head: () => ({ meta: [{ title: 'Contact — CareerHub' }] }),
  component: Contact,
});

const schema = z.object({
  name: z.string().min(1, { error: 'Please enter your name' }),
  email: z.email({ error: 'Enter a valid email' }),
  subject: z.string().min(1, { error: 'Add a subject' }),
  message: z.string().min(5, { error: 'Tell us a bit more' }),
});
type Values = z.infer<typeof schema>;

function Contact() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', subject: '', message: '' } });
  const send = useMutation({ mutationFn: (v: Values) => sendContactMessage({ data: v }), onSuccess: () => { toast.success('Message sent'); form.reset(); }, onError: e => toast.error(e.message) });
  const err = form.formState.errors;
  const field = (k: keyof Values, label: string, el: React.ReactNode) => (
    <div className="space-y-1.5"><Label htmlFor={k}>{label}</Label>{el}<AnimatePresence>{err[k] && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-xs text-destructive">{err[k]?.message}</motion.p>}</AnimatePresence></div>
  );
  return (
    <Page>
      <PageHero eyebrow="Contact" icon={<MessageSquare className="h-4 w-4" />} tone="from-sky-50 via-white to-blue-50" title={<>Let's <span className="text-gradient">talk</span></>} subtitle="Questions, partnerships or feedback — we read every message." />
      <div className="container mx-auto grid gap-10 px-4 lg:grid-cols-[1fr_1.4fr]">
        <Reveal variant="left" className="space-y-4">
          <div className="rounded-2xl border bg-white p-6"><Mail className="h-6 w-6 text-primary" /><p className="mt-3 font-bold">Email us</p><p className="text-sm text-muted-foreground">hello@careerhub.example</p></div>
          <div className="rounded-2xl bg-brand-gradient p-6 text-white"><p className="font-bold">Hiring or offering a course?</p><p className="mt-1 text-sm text-white/85">Send us the details and we'll get it listed.</p></div>
        </Reveal>
        <Reveal variant="right">
          {send.isSuccess ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl border bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" /><p className="mt-4 text-lg font-bold">Thanks — we'll be in touch soon.</p>
              <Button variant="outline" className="mt-6 rounded-full" onClick={() => send.reset()}>Send another</Button>
            </motion.div>
          ) : (
            <form onSubmit={form.handleSubmit(v => send.mutate(v))} className="space-y-4 rounded-3xl border bg-white p-6 md:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                {field('name', 'Name', <Input id="name" {...form.register('name')} />)}
                {field('email', 'Email', <Input id="email" type="email" {...form.register('email')} />)}
              </div>
              {field('subject', 'Subject', <Input id="subject" {...form.register('subject')} />)}
              {field('message', 'Message', <Textarea id="message" rows={6} {...form.register('message')} />)}
              <Button className="btn-press w-full rounded-full bg-brand-gradient" disabled={send.isPending}>{send.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Send message</Button>
            </form>
          )}
        </Reveal>
      </div>
    </Page>
  );
}
