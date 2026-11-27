import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { z } from 'zod';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';

/** Form state + zod validation + save mutation shared by every "Add / Edit" drawer. */
export function useDrawerForm<S extends z.ZodType<Record<string, unknown>>>(opts: {
  schema: S; initial: z.input<S>; kind: string; save: (values: z.output<S>) => Promise<unknown>; onSaved: () => void;
}) {
  const qc = useQueryClient();
  const [v, setV] = useState(opts.initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const m = useMutation({
    mutationFn: opts.save,
    onSuccess: async () => {
      setSaved(true);
      toast.success('Saved');
      await qc.invalidateQueries({ queryKey: ['content'] });
      await qc.invalidateQueries({ queryKey: [opts.kind] });
      await qc.invalidateQueries({ queryKey: ['home'] });
      setTimeout(() => { setSaved(false); opts.onSaved(); }, 650);
    },
    onError: e => toast.error(e.message),
  });
  const set = (p: Partial<z.input<S>>) => setV(s => ({ ...(s as object), ...p }) as z.input<S>);
  const submit = () => {
    const r = opts.schema.safeParse(v);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[String(i.path[0])] ??= i.message.includes('>=') ? 'Required' : i.message;
      setErrors(errs);
      toast.error('Please fix the highlighted fields');
      return;
    }
    setErrors({});
    m.mutate(r.data);
  };
  return { v, set, errors, submit, pending: m.isPending, saved };
}

export function DrawerBody({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <>
      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">{children}</div>
      <div className="flex items-center justify-end gap-2 border-t border-[#232329] bg-[#0B0B0E] px-6 py-4">{footer}</div>
    </>
  );
}

export function SaveButton({ pending, saved, onClick, label = 'Save' }: { pending: boolean; saved: boolean; onClick: () => void; label?: string }) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} onClick={onClick} disabled={pending || saved} className="btn-press flex h-10 min-w-[120px] items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-90">
      <AnimatePresence mode="wait" initial={false}>
        {saved ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }}><Check className="h-4 w-4" strokeWidth={3} /></motion.span>
          : pending ? <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Loader2 className="h-4 w-4 animate-spin" /></motion.span>
          : <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{label}</motion.span>}
      </AnimatePresence>
    </motion.button>
  );
}

export function Pick({ value, onChange, options, placeholder = 'Select…' }: { value: string; onChange: (v: string) => void; options: readonly string[]; placeholder?: string }) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger className="h-10 rounded-xl border-[#232329] bg-[#0A0A0C]"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent className="border-[#232329] bg-[#0E0E11]">{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export const splitTags = (s: string) => s.split(',').map(t => t.trim()).filter(Boolean);
