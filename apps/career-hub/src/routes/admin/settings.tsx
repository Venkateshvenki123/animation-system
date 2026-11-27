import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { inputCls } from '../../components/admin/kit';
import { addAdmin, removeAdmin } from '../../lib/manage.functions';
import { peopleQuery } from '../../lib/queries';

export const Route = createFileRoute('/admin/settings')({ component: SettingsPage });

function SettingsPage() {
  const qc = useQueryClient();
  const { data } = useQuery(peopleQuery);
  const [email, setEmail] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: ['admins'] });
  const add = useMutation({ mutationFn: () => addAdmin({ data: { email } }), onSuccess: () => { toast.success(`${email} can now sign in to the admin portal`); setEmail(''); return refresh(); }, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: (id: string) => removeAdmin({ data: { id } }), onSuccess: () => { toast.success('Admin removed'); return refresh(); }, onError: e => toast.error(e.message) });
  return (
    <div className="max-w-2xl space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">Settings</h1><p className="text-sm text-muted-foreground">Who can access the admin portal. Admins sign in at /admin/login with an emailed one-time code.</p></div>
      <form onSubmit={e => { e.preventDefault(); add.mutate(); }} className="flex gap-2 rounded-2xl border border-[#232329] bg-[#0E0E11] p-4">
        <input type="email" required className={inputCls} value={email} onChange={e => setEmail(e.target.value)} placeholder="new.admin@company.com" />
        <button disabled={add.isPending} className="btn-press flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">{add.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}Add admin</button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-[#232329] bg-[#0E0E11]">
        <AnimatePresence initial={false}>
          {data?.admins.map(a => (
            <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 20 }} className="flex items-center gap-3 border-b border-[#232329] px-5 py-3 last:border-0">
              <ShieldCheck className="h-4 w-4 text-primary" /><span className="flex-1 text-sm">{a.email}</span>
              <button onClick={() => remove.mutate(a.id)} disabled={remove.isPending} className="text-muted-foreground hover:text-red-300" aria-label={`Remove ${a.email}`}><Trash2 className="h-4 w-4" /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
