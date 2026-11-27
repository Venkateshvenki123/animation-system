import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { AdminShell } from '../components/admin/AdminShell';
import { AdminGate } from '../components/admin/AdminGate';
import { Shimmer } from '../components/motion';
import { adminAccessQuery } from '../lib/queries';

export const Route = createFileRoute('/admin')({
  ssr: 'data-only',
  beforeLoad: ({ context }) => {
    if (!context.user) throw redirect({ to: '/admin/login' });
    return { user: context.user };
  },
  loader: ({ context }) => context.queryClient.query(adminAccessQuery),
  head: () => ({ meta: [{ title: 'Admin — CareerHub' }, { name: 'robots', content: 'noindex' }] }),
  pendingComponent: () => <div className="dark grid min-h-screen gap-4 bg-[#050505] p-8 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Shimmer key={i} className="h-32" />)}</div>,
  component: AdminLayout,
});

function AdminLayout() {
  const { data: access } = useSuspenseQuery(adminAccessQuery);
  const { user } = Route.useRouteContext();
  if (!access.isAdmin) return <AdminGate canClaim={access.canClaim} email={user.email} />;
  return <AdminShell user={user}><Outlet /></AdminShell>;
}
