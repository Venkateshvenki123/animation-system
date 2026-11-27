import { createFileRoute } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Radar, Search, Send } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import { StatusBadge } from '../../components/DashShell';
import { Page } from '../../components/motion';
import { PageHero } from '../../components/PageBits';
import { RequestFields, requestSchema, type RequestValues } from '../../components/RequestForm';
import { RequestThread } from '../../components/RequestThread';
import { areaCls, Field, inputCls, Toggle } from '../../components/admin/kit';
import { replyToRequest, trackRequest } from '../../lib/requests.functions';
import { fmtDate } from '../../lib/format';

export const Route = createFileRoute('/_site/track-request')({
  validateSearch: z.object({ code: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Track your request — CareerHub' }] }),
  component: TrackPage,
});

function TrackPage() {
  const [code, setCode] = useState(Route.useSearch().code ?? '');
  const [email, setEmail] = useState('');
  const look = useMutation({ mutationFn: () => trackRequest({ data: { code, email } }), onError: e => toast.error(e.message) });
  return (
    <Page>
      <PageHero eyebrow="Track" icon={<Radar className="h-4 w-4" />} title={<>Track your <span className="text-primary">request</span></>} subtitle="Enter the tracking code you received and the email you used. No sign-in needed." />
      <div className="container mx-auto max-w-3xl space-y-6 px-4 pb-20">
        <form onSubmit={e => { e.preventDefault(); look.mutate(); }} className="grid gap-3 rounded-3xl border border-border bg-card/70 p-5 backdrop-blur-xl sm:grid-cols-[1fr_1.4fr_auto]">
          <input className={inputCls + ' font-mono uppercase'} value={code} onChange={e => setCode(e.target.value)} placeholder="REQ-1234" aria-label="Tracking code" />
          <input className={inputCls} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" />
          <button disabled={look.isPending || code.length < 4 || !email} className="btn-press flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {look.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}Check status
          </button>
        </form>
        <AnimatePresence mode="wait">{look.data && <Result key={look.data.request.id + look.data.thread.length} data={look.data} creds={{ code, email }} refresh={() => look.mutate()} />}</AnimatePresence>
      </div>
    </Page>
  );
}

type Data = Awaited<ReturnType<typeof trackRequest>>;

function Result({ data, creds, refresh }: { data: Data; creds: { code: string; email: string }; refresh: () => void }) {
  const r = data.request;
  const open = r.status === 'Pending' || r.status === 'Clarification Needed';
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6 rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-mono text-xs text-primary">{r.code} · {r.type}</p><h2 className="mt-1 text-xl font-bold">{r.title}</h2><p className="text-xs text-muted-foreground">Submitted {fmtDate(r.submittedAt, true)} · {r.category}</p></div>
        <StatusBadge status={r.status} />
      </div>
      {r.status === 'Clarification Needed' && <p className="rounded-xl border border-sky-400/30 bg-sky-400/10 p-3 text-sm text-sky-200">Our team needs a little more detail — read their comment below and reply.</p>}
      <RequestThread messages={data.thread} />
      {open && <Reply r={r} creds={creds} onDone={refresh} />}
    </motion.div>
  );
}

function Reply({ r, creds, onDone }: { r: Data['request']; creds: { code: string; email: string }; onDone: () => void }) {
  const [body, setBody] = useState('');
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState<RequestValues>({ type: r.type === 'Internship' ? 'Internship' : 'Course', title: r.title, category: r.category, level: r.level, mode: r.mode, duration: r.duration, description: r.description, targetDate: r.targetDate });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const send = useMutation({
    mutationFn: () => replyToRequest({ data: { ...creds, body, edits: editing ? { ...v, duration: v.duration || undefined, targetDate: v.targetDate || undefined } : undefined } }),
    onSuccess: () => { toast.success('Reply sent — the team will take another look'); onDone(); },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    if (editing) { const res = requestSchema.safeParse(v); const errs: Record<string, string> = {}; for (const i of res.error?.issues ?? []) errs[String(i.path[0])] ??= i.message; setErrors(errs); if (!res.success) return; }
    send.mutate();
  };
  return (
    <div className="space-y-4 border-t border-border pt-5">
      <Field label="Your reply"><textarea rows={4} className={areaCls} value={body} onChange={e => setBody(e.target.value)} placeholder="Clarify what you meant…" /></Field>
      <Toggle checked={editing} onChange={setEditing} label="Also edit my request details" />
      <AnimatePresence>{editing && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-4 overflow-hidden"><RequestFields v={v} set={p => setV(s => ({ ...s, ...p }))} errors={errors} /></motion.div>}</AnimatePresence>
      <button onClick={submit} disabled={body.trim().length < 2 || send.isPending} className="btn-press flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground disabled:opacity-50">
        {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{editing ? 'Send reply & resubmit' : 'Send reply'}
      </button>
    </div>
  );
}
