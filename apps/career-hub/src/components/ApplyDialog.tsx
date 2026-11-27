import { useRouteContext } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { loginWithRedirect } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Textarea } from '@project/components/ui/textarea';
import { applyToOpening } from '../lib/user.functions';

export function ApplyDialog({ target, onClose }: { target: { kind: 'Job' | 'Internship'; id: string; title: string; company: string } | null; onClose: () => void }) {
  const { user } = useRouteContext({ from: '__root__' });
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const apply = useMutation({
    mutationFn: () => applyToOpening({ data: { kind: target!.kind, id: target!.id, note: note || undefined } }),
    onSuccess: async () => {
      setDone(true);
      toast.success('Application submitted!');
      await qc.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: e => toast.error(e.message),
  });
  const close = () => { onClose(); setTimeout(() => { setDone(false); setNote(''); }, 300); };
  return (
    <Dialog open={!!target} onOpenChange={o => !o && close()}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.1 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="h-9 w-9" />
              </motion.div>
              <h3 className="mt-4 text-lg font-bold">You're in the running!</h3>
              <p className="mt-1 text-sm text-muted-foreground">Track this application from your dashboard.</p>
              <Button className="mt-6 rounded-full" onClick={close}>Done</Button>
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0, y: -8 }}>
              <DialogHeader>
                <DialogTitle>Apply — {target?.title}</DialogTitle>
                <DialogDescription>{target?.company}</DialogDescription>
              </DialogHeader>
              {user ? (
                <div className="mt-4 space-y-4">
                  <Textarea placeholder="A short note to the employer (optional)" value={note} onChange={e => setNote(e.target.value)} rows={4} />
                  <Button className="btn-press w-full rounded-full bg-primary text-primary-foreground" disabled={apply.isPending} onClick={() => apply.mutate()}>
                    {apply.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Submit application
                  </Button>
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-secondary p-4 text-sm">
                  <p>Sign in to apply and track your applications.</p>
                  <Button className="mt-3 w-full rounded-full" onClick={() => loginWithRedirect()}>Sign in to apply</Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
