import { createFileRoute, Outlet } from '@tanstack/react-router';
import { SiteNav } from '../components/SiteNav';
import { SiteFooter } from '../components/SiteFooter';

export const Route = createFileRoute('/_site')({ component: SiteLayout });

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <div className="flex-1"><Outlet /></div>
      <SiteFooter />
    </div>
  );
}
