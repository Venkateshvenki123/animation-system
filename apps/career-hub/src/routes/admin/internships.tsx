import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { ContentManager } from '../../components/admin/ContentManager';
import { Drawer } from '../../components/admin/kit';
import { InternshipForm } from '../../components/admin/forms';
import { adminContentQuery } from '../../lib/queries';
import { fmtDate } from '../../lib/format';
import type { AdminInternship } from '../../lib/types';

export const Route = createFileRoute('/admin/internships')({
  validateSearch: z.object({ new: z.boolean().optional(), title: z.string().optional(), category: z.string().optional(), description: z.string().optional(), level: z.string().optional() }),
  component: Manage,
});

function Manage() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useQuery(adminContentQuery);
  const [editing, setEditing] = useState<{ row: AdminInternship | null } | null>(s.new ? { row: null } : null);
  const prefill = s.title ? { title: s.title, category: s.category ?? '', description: s.description, level: s.level } : undefined;
  const close = () => { setEditing(null); if (s.new) void navigate({ search: {} }); };
  return (
    <>
      <ContentManager<AdminInternship> kind="internships" title="Manage Internships" addLabel="Add Internship" rows={data?.internships} statuses={['Open', 'Closing Soon', 'Closed', 'Draft']} onEdit={row => setEditing({ row })}
        search={r => `${r.title} ${r.company} ${r.category}`}
        columns={[{ label: "Title", render: r => <span className="font-medium">{r.title}</span>, className: "max-w-[280px] truncate" }, { label: "Company", render: r => r.company }, { label: "Stipend", render: r => r.stipend || "—" }, { label: "Duration", render: r => r.duration }, { label: "Deadline", render: r => fmtDate(r.deadline) || "—" }]}
        card={r => <><div className="aspect-video overflow-hidden bg-[#0A0A0C]">{r.logo ? <img src={r.logo} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center font-mono text-3xl text-primary/40">{r.company[0]}</div>}</div><div className="p-4"><p className="truncate font-semibold">{r.title}</p><p className="truncate text-xs text-muted-foreground">{`${r.company} · ${r.duration} · ${r.stipend}`}</p></div></>} />
      <Drawer open={!!editing} onOpenChange={o => !o && close()} title={editing?.row ? `Edit ${editing.row.title}` : 'Add Internship'} description="Internship details, stipend, perks and deadline.">
        {editing && <InternshipForm row={editing.row} prefill={prefill} onDone={close} />}
      </Drawer>
    </>
  );
}
