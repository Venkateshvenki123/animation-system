import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Loader2, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { logout } from 'zitejs/auth';
import { claimAdmin } from '../../lib/admin.functions';

export function AdminGate({ canClaim, email }: { canClaim: boolean; email: string }) {
  const qc = useQueryClient();
  const claim = useMutation({ mutationFn: () => claimAdmin(), onSuccess: () => { toast.success('You are now an admin'); return qc.invalidateQueries({ queryKey: ['admins'] }); }, onError: e => toast.error(e.message) });
  return (
    <div className="dark grid min-h-screen place-items-center bg-[#050505] p-4 text-foreground">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md rounded-3xl border border-[#232329] bg-[#0E0E11] p-8 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-xl font-bold">{canClaim ? 'Set up the first admin' : 'Not an admin account'}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{canClaim ? `No admin exists yet. Claim admin access for ${email}.` : `${email} doesn't have admin access. Ask an existing admin to add you in Settings.`}</p>
        <div className="mt-6 flex justify-center gap-2">
          {canClaim && <button className="btn-press flex items-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" disabled={claim.isPending} onClick={() => claim.mutate()}>{claim.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Claim admin access</button>}
          <button className="rounded-xl border border-[#232329] px-4 py-2 text-sm" onClick={() => logout({ returnTo: '/admin/login' })}>Sign out</button>
        </div>
      </motion.div>
    </div>
  );
}
