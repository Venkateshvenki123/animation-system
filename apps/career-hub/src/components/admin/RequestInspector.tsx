import { useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, HelpCircle, Loader2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { cn } from '@project/components/lib/utils';
import { actOnRequest } from '../../lib/requests.functions';
import { threadQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';
import type { CustomRequest } from '../../lib/types';
import { StatusBadge } from '../DashShell';
import { RequestThread } from '../RequestThread';
import { Shimmer } from '../motion';
import { areaCls, Toggle } from './kit';

const TEMPLATES = ['Please specify the exact software/tools you want covered.', 'Please clarify your preferred skill level & location.', 'Could you share your target timeline?', 'Which companies or industries are you most interested in?'];
type Action = 'approve' | 'clarify' | 'deny' | 'comment';

export function RequestInspector({ r }: { r: CustomRequest }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: thread } = useQuery(threadQuery(r.id));
  const [mode, setMode] = useState<null | 'approve' | 'comment' | 'deny'>(null);
  const [note, setNote] = useState('');
  const [clarify, setClarify] = useState(true);
  const [draft, setDraft] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const act = useMutation({
    mutationFn: (a: Action) => actOnRequest({ data: { id: r.id, action: a, note: note.trim() || undefined } }),
    onSuccess: async (_d, a) => {
      toast.success({ approve: 'Request approved', clarify: 'Clarification requested', deny: 'Request denied', comment: 'Comment posted' }[a], { description: 'The requester will see this on the tracking page.' });
      setMode(null); setNote('');
      await qc.invalidateQueries({ queryKey: ['customRequests'] });
      if (a === 'approve') {
        setCelebrate(true);
        setTimeout(() => {
          setCelebrate(false);
          if (draft) void navigate({ to: r.type === 'Internship' ? '/admin/internships' : '/admin/courses', search: { new: true, title: r.title, category: r.category, description: r.description, level: r.level } });
        }, 1100);
      }
    },
    onError: e => toast.error(e.message),
  });
  const closed = r.status === 'Approved' || r.status === 'Denied';
  return (
    <div className="relative flex-1 space-y-6 overflow-y-auto px-6 py-6">
      <AnimatePresence>{celebrate && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-20 grid place-items-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid h-24 w-24 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_0_60px_hsl(var(--primary))]"><Check className="h-12 w-12" strokeWidth={3} /></motion.div>
        </motion.div>
      )}</AnimatePresence>
      <section className="flex items-center gap-3 rounded-2xl border border-[#232329] bg-[#0E0E11] p-4">
        <div className="grid h-11 w-11 place-items-center rounded-full bg-primary/15 font-semibold text-primary">{r.name[0]?.toUpperCase()}</div>
        <div className="min-w-0 flex-1"><p className="font-semibold">{r.name}</p><a href={`mailto:${r.email}`} className="text-xs text-muted-foreground hover:text-primary">{r.email}</a></div>
        <div className="flex flex-col items-end gap-1"><StatusBadge status={r.status} /><span className="text-[10px] text-muted-foreground">Guest · tracking {r.code}</span></div>
      </section>
      <section className="grid grid-cols-2 gap-3 text-sm">
        {[['Type', r.type], ['Category', r.category], ['Skill level', r.level], ['Mode', r.mode], ['Duration', r.duration || '—'], ['Target date', r.targetDate ? fmtDate(r.targetDate, true) : '—']].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-[#232329] bg-[#0A0A0C] p-3"><p className="mono-label text-[9px]">{k}</p><p className="mt-0.5">{v}</p></div>
        ))}
        <div className="col-span-2 rounded-xl border border-[#232329] bg-[#0A0A0C] p-3"><p className="mono-label text-[9px]">Details</p><p className="mt-1 whitespace-pre-wrap text-foreground/90">{r.description}</p></div>
      </section>
      <section><p className="mono-label mb-3 text-[10px]">Activity</p>{thread ? <RequestThread messages={thread} /> : <Shimmer className="h-24" />}</section>

      <AnimatePresence mode="wait">
        {mode === 'comment' && (
          <motion.section key="c" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3 rounded-2xl border border-sky-400/30 bg-sky-400/[0.04] p-4">
            <div className="flex flex-wrap gap-1.5">{TEMPLATES.map(t => <button key={t} onClick={() => setNote(n => (n ? `${n}\n${t}` : t))} className="rounded-full border border-sky-400/30 px-2.5 py-1 text-[11px] text-sky-200 hover:bg-sky-400/10">{t}</button>)}</div>
            <textarea autoFocus rows={4} className={areaCls} value={note} onChange={e => setNote(e.target.value)} placeholder="Write a comment or question for the requester…" />
            <Toggle checked={clarify} onChange={setClarify} label="Mark as Clarification Needed" />
            <div className="flex justify-end gap-2"><button onClick={() => setMode(null)} className="rounded-xl px-3 py-2 text-sm text-muted-foreground">Cancel</button>
              <Btn tone="sky" busy={act.isPending} disabled={!note.trim()} onClick={() => act.mutate(clarify ? 'clarify' : 'comment')}>Post comment</Btn></div>
          </motion.section>
        )}
        {mode === 'approve' && (
          <motion.section key="a" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3 rounded-2xl border border-primary/30 bg-primary/[0.04] p-4">
            <textarea autoFocus rows={3} className={areaCls} value={note} onChange={e => setNote(e.target.value)} placeholder="Optional note, e.g. “Approved! We're adding this course this week.”" />
            <Toggle checked={draft} onChange={setDraft} label={`Create a draft ${r.type.toLowerCase()} from this request`} />
            <div className="flex justify-end gap-2"><button onClick={() => setMode(null)} className="rounded-xl px-3 py-2 text-sm text-muted-foreground">Cancel</button>
              <Btn tone="lime" busy={act.isPending} onClick={() => act.mutate('approve')}>Confirm approval</Btn></div>
          </motion.section>
        )}
      </AnimatePresence>

      {!mode && (
        <div className="sticky bottom-0 -mx-6 flex flex-wrap gap-2 border-t border-[#232329] bg-[#0B0B0E]/95 px-6 py-4 backdrop-blur">
          {!closed && <Btn tone="lime" onClick={() => setMode('approve')}><CheckCircle2 className="h-4 w-4" />Approve</Btn>}
          <Btn tone="sky" onClick={() => { setClarify(!closed); setMode('comment'); }}><HelpCircle className="h-4 w-4" />{closed ? 'Add comment' : 'Request clarification'}</Btn>
          {!closed && <Btn tone="rose" onClick={() => setMode('deny')}><XCircle className="h-4 w-4" />Deny</Btn>}
        </div>
      )}

      <Dialog open={mode === 'deny'} onOpenChange={o => !o && setMode(null)}>
        <DialogContent className="border-[#232329] bg-[#0E0E11]/95 backdrop-blur-xl">
          <DialogHeader><DialogTitle>Deny {r.code}</DialogTitle><DialogDescription>The requester will see this reason on their tracking page.</DialogDescription></DialogHeader>
          <textarea autoFocus rows={4} className={areaCls} value={note} onChange={e => setNote(e.target.value)} placeholder="Reason for denial (required)" />
          <div className="flex justify-end gap-2"><button onClick={() => setMode(null)} className="rounded-xl px-3 py-2 text-sm text-muted-foreground">Cancel</button>
            <Btn tone="rose" busy={act.isPending} disabled={!note.trim()} onClick={() => act.mutate('deny')}>Confirm denial</Btn></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const TONES = { lime: 'bg-primary text-primary-foreground', sky: 'border border-sky-400/40 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20', rose: 'border border-rose-400/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20' };
function Btn({ tone, busy, disabled, onClick, children }: { tone: keyof typeof TONES; busy?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <motion.button whileTap={{ scale: 0.96 }} disabled={busy || disabled} onClick={onClick} className={cn('btn-press flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50', TONES[tone])}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{children}</motion.button>;
}
