import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { ContentManager } from '../../components/admin/ContentManager';
import { Drawer } from '../../components/admin/kit';
import { JobForm } from '../../components/admin/forms';
import { adminContentQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';
import type { AdminJob } from '../../lib/types';

export const Route = createFileRoute('/admin/jobs')({
  validateSearch: z.object({ new: z.boolean().optional(), title: z.string().optional(), category: z.string().optional(), description: z.string().optional(), level: z.string().optional() }),
  component: Manage,
});

function Manage() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useQuery(adminContentQuery);
  const [editing, setEditing] = useState<{ row: AdminJob | null } | null>(s.new ? { row: null } : null);
  const prefill = s.title ? { title: s.title, category: s.category ?? '', description: s.description, level: s.level } : undefined;
  const close = () => { setEditing(null); if (s.new) void navigate({ search: {} }); };
  return (
    <>
      <ContentManager<AdminJob> kind="jobs" title="Manage Jobs" addLabel="Add Job" rows={data?.jobs} statuses={['Published', 'Draft', 'Closed']} onEdit={row => setEditing({ row })}
        search={r => `${r.title} ${r.company} ${r.category} ${r.location}`}
        columns={[{ label: "Title", render: r => <span className="font-medium">{r.title}</span>, className: "max-w-[280px] truncate" }, { label: "Company", render: r => r.company }, { label: "Mode", render: r => r.workMode }, { label: "Featured", render: r => (r.featured ? <span className="text-primary">★ Featured</span> : "—") }, { label: "Posted", render: r => fmtDate(r.postedAt) }]}
        card={r => <><div className="aspect-video overflow-hidden bg-[#0A0A0C]">{r.logo ? <img src={r.logo} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center font-mono text-3xl text-primary/40">{r.company[0]}</div>}</div><div className="p-4"><p className="truncate font-semibold">{r.title}</p><p className="truncate text-xs text-muted-foreground">{`${r.company} · ${r.location}${r.featured ? " · ★" : ""}`}</p></div></>} />
      <Drawer open={!!editing} onOpenChange={o => !o && close()} title={editing?.row ? `Edit ${editing.row.title}` : 'Add Job'} description="Role details, application settings and visibility.">
        {editing && <JobForm row={editing.row}  onDone={close} />}
      </Drawer>
    </>
  );
}
