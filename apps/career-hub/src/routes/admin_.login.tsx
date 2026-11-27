import { createFileRoute, redirect } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { loginWithRedirect } from 'zitejs/auth';
import { Logo } from '../components/SiteNav';

export const Route = createFileRoute('/admin_/login')({
  ssr: 'data-only',
  beforeLoad: ({ context }) => { if (context.user) throw redirect({ to: '/admin/dashboard' }); },
  head: () => ({ meta: [{ title: 'Admin sign-in — CareerHub' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="dark relative grid min-h-screen place-items-center overflow-hidden bg-[#050505] p-4 text-foreground">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-40 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
      <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm rounded-3xl border border-[#232329] bg-[#0E0E11]/90 p-8 shadow-[0_0_80px_-20px_hsl(var(--primary)/0.35)] backdrop-blur-xl">
        <div className="flex items-center gap-2"><Logo compact /><span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Admin portal</span></div>
        <h1 className="mt-8 text-2xl font-bold tracking-tight">Sign in to the command center</h1>
        <p className="mt-2 text-sm text-muted-foreground">Restricted to CareerHub administrators. We'll email you a secure one-time sign-in code.</p>
        <div className="mt-6 space-y-3 text-sm text-muted-foreground">
          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />Verified by email code</p>
          <p className="flex items-center gap-2"><Lock className="h-4 w-4 text-primary" />Only approved admin emails get in</p>
        </div>
        <button disabled={busy} onClick={() => { setBusy(true); loginWithRedirect({ redirectUrl: '/admin/dashboard' }); }}
          className="btn-press group mt-8 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground disabled:opacity-70">
          Continue with email<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </motion.div>
    </div>
  );
}
