import { motion } from 'framer-motion';
import { CheckCircle2, HelpCircle, MessageSquare, Pencil, Send, XCircle } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { fmtDate } from '../lib/format';

export type ThreadMsg = { id: string; body: string; role: string; author: string; event: string; at: string };

const ICON: Record<string, typeof Send> = { Submitted: Send, Approved: CheckCircle2, Denied: XCircle, Clarification: HelpCircle, Edited: Pencil };
const TONE: Record<string, string> = { Approved: 'text-primary border-primary/40', Denied: 'text-red-300 border-red-400/40', Clarification: 'text-sky-300 border-sky-400/40' };
const time = (iso: string) => (iso ? `${fmtDate(iso, true)} · ${iso.slice(11, 16)} UTC` : '');

export function RequestThread({ messages }: { messages: ThreadMsg[] }) {
  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {messages.map((m, i) => {
        const Icon = ICON[m.event] ?? MessageSquare;
        const admin = m.role === 'Admin';
        return (
          <motion.li key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.05 }} className="relative">
            <span className={cn('absolute -left-[37px] grid h-7 w-7 place-items-center rounded-full border bg-background', TONE[m.event] ?? 'border-border text-muted-foreground')}><Icon className="h-3.5 w-3.5" /></span>
            <div className={cn('rounded-xl border p-3', admin ? 'border-primary/20 bg-primary/[0.04]' : 'border-border bg-[#0A0A0C]')}>
              <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-foreground">{m.author || m.role}</span>
                <span className={cn('rounded-full px-1.5 py-px font-mono text-[9px] uppercase tracking-wider', admin ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{admin ? 'Admin' : m.role === 'User' ? 'Requester' : m.role}</span>
                <span className="text-muted-foreground">{m.event}</span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">{time(m.at)}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-foreground/90">{m.body}</p>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
