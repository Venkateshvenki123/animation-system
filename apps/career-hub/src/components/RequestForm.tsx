import { Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { cn } from '@project/components/lib/utils';
import { CATEGORIES } from '../lib/categories';
import { submitCustomRequest } from '../lib/requests.functions';
import { areaCls, DateField, Field, inputCls, Segmented } from './admin/kit';

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Fresher'] as const;
export const MODES = ['Online', 'Remote', 'Hybrid', 'On-site'] as const;
const TYPES = ['Course', 'Internship'] as const;

export const requestSchema = z.object({
  title: z.string().trim().min(3, { error: 'Tell us what you are looking for' }),
  category: z.string().min(1, { error: 'Pick a category' }),
  level: z.string().min(1, { error: 'Pick a level' }),
  mode: z.string().min(1, { error: 'Pick a mode' }),
  description: z.string().trim().min(20, { error: 'Add a bit more detail (20+ characters)' }),
});
const contactSchema = z.object({ name: z.string().trim().min(2, { error: 'Enter your name' }), email: z.email({ error: 'Enter a valid email' }) });

export type RequestValues = { type: 'Course' | 'Internship'; title: string; category: string; level: string; mode: string; duration: string; description: string; targetDate: string };

export function RequestFields({ v, set, errors }: { v: RequestValues; set: (p: Partial<RequestValues>) => void; errors: Record<string, string> }) {
  return (
    <>
      <Field label="What are you looking for?" error={errors.title}>
        <input className={inputCls} value={v.title} onChange={e => set({ title: e.target.value })} placeholder={v.type === 'Course' ? 'e.g. Advanced React & Next.js Bootcamp' : 'e.g. Data Analytics Summer Internship'} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" error={errors.category}><Pick value={v.category} onChange={c => set({ category: c })} options={CATEGORIES.map(c => c.name)} placeholder="Choose category" /></Field>
        <Field label={v.type === 'Course' ? 'Skill level' : 'Experience'} error={errors.level}><Pick value={v.level} onChange={c => set({ level: c })} options={[...LEVELS]} placeholder="Choose level" /></Field>
        <Field label="Preferred mode" error={errors.mode}><Pick value={v.mode} onChange={c => set({ mode: c })} options={[...MODES]} placeholder="Choose mode" /></Field>
        <Field label="Preferred duration"><input className={inputCls} value={v.duration} onChange={e => set({ duration: e.target.value })} placeholder="e.g. 6 weeks, 3 months" /></Field>
      </div>
      <Field label="Details & requirements" error={errors.description}>
        <textarea rows={5} className={areaCls} value={v.description} onChange={e => set({ description: e.target.value })} placeholder="Exact topics, tools, skills or the kind of company you're hoping for…" />
      </Field>
      <Field label="Target date (optional)"><DateField value={v.targetDate} onChange={d => set({ targetDate: d })} /></Field>
    </>
  );
}

function Pick({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: string[]; placeholder: string }) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger className="h-10 rounded-xl border-border bg-[#0A0A0C]"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function RequestForm({ initial }: { initial?: Partial<RequestValues> }) {
  const [v, setV] = useState<RequestValues>({ type: 'Course', title: '', category: '', level: '', mode: '', duration: '', description: '', targetDate: '', ...initial });
  const [contact, setContact] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (p: Partial<RequestValues>) => setV(s => ({ ...s, ...p }));
  const submit = useMutation({
    mutationFn: () => submitCustomRequest({ data: { ...v, ...contact, targetDate: v.targetDate || undefined, duration: v.duration || undefined } }),
    onError: e => toast.error(e.message),
  });
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const r1 = requestSchema.safeParse(v), r2 = contactSchema.safeParse(contact);
    const errs: Record<string, string> = {};
    for (const i of [...(r1.error?.issues ?? []), ...(r2.error?.issues ?? [])]) errs[String(i.path[0])] ??= i.message;
    setErrors(errs);
    if (!Object.keys(errs).length) submit.mutate();
  };
  if (submit.data) return <Success code={submit.data.code} email={contact.email} />;
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Segmented options={TYPES} value={v.type} onChange={t => set({ type: t })} id="req-type" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}><input className={inputCls} value={contact.name} onChange={e => setContact(c => ({ ...c, name: e.target.value }))} placeholder="Your name" /></Field>
        <Field label="Email address" error={errors.email}><input type="email" className={inputCls} value={contact.email} onChange={e => setContact(c => ({ ...c, email: e.target.value }))} placeholder="you@example.com" /></Field>
      </div>
      <RequestFields v={v} set={set} errors={errors} />
      <motion.button whileTap={{ scale: 0.97 }} disabled={submit.isPending} className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-70">
        {submit.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{submit.isPending ? 'Submitting…' : 'Submit request'}
      </motion.button>
    </form>
  );
}

function Success({ code, email }: { code: string; email: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { void navigator.clipboard.writeText(code); setCopied(true); toast.success('Tracking code copied'); setTimeout(() => setCopied(false), 1800); };
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-8 w-8" strokeWidth={3} /></motion.div>
      <h3 className="mt-5 text-2xl font-bold">Request received</h3>
      <p className="mt-1 text-sm text-muted-foreground">Save your tracking code — you'll need it with <span className="text-foreground">{email}</span> to check status.</p>
      <button onClick={copy} className="group mx-auto mt-6 flex items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-6 py-4 font-mono text-2xl font-bold tracking-widest text-primary">
        {code}<AnimatePresence mode="wait">{copied ? <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check className="h-5 w-5" /></motion.span> : <motion.span key="p" initial={{ scale: 0 }} animate={{ scale: 1 }}><Copy className="h-5 w-5 opacity-70 group-hover:opacity-100" /></motion.span>}</AnimatePresence>
      </button>
      <Link to="/track-request" search={{ code }} className={cn('mt-6 inline-block text-sm font-semibold text-primary hover:underline')}>Track this request →</Link>
    </motion.div>
  );
}
