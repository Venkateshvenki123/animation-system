import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { ContentManager } from '../../components/admin/ContentManager';
import { Drawer } from '../../components/admin/kit';
import { ResourceForm } from '../../components/admin/forms';
import { adminContentQuery } from '../../lib/queries';
import type { AdminResource } from '../../lib/types';

export const Route = createFileRoute('/admin/resources')({
  validateSearch: z.object({ new: z.boolean().optional(), title: z.string().optional(), category: z.string().optional(), description: z.string().optional(), level: z.string().optional() }),
  component: Manage,
});

function Manage() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useQuery(adminContentQuery);
  const [editing, setEditing] = useState<{ row: AdminResource | null } | null>(s.new ? { row: null } : null);
  const prefill = s.title ? { title: s.title, category: s.category ?? '', description: s.description, level: s.level } : undefined;
  const close = () => { setEditing(null); if (s.new) void navigate({ search: {} }); };
  return (
    <>
      <ContentManager<AdminResource> kind="resources" title="Career Resources" addLabel="Add Resource" rows={data?.resources} statuses={['Published', 'Draft']} onEdit={row => setEditing({ row })}
        search={r => `${r.title} ${r.type} ${r.category}`}
        columns={[{ label: "Title", render: r => <span className="font-medium">{r.title}</span>, className: "max-w-[280px] truncate" }, { label: "Type", render: r => r.type }, { label: "File", render: r => (r.hasFile ? r.fileSize || "Attached" : <span className="text-amber-300">Missing</span>) }, { label: "Downloads", render: r => <span className="font-mono">{r.downloads}</span> }]}
        card={r => <><div className="aspect-video overflow-hidden bg-[#0A0A0C]">{r.thumbnail ? <img src={r.thumbnail} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" /> : <div className="grid h-full place-items-center font-mono text-3xl text-primary/40">{r.type[0]}</div>}</div><div className="p-4"><p className="truncate font-semibold">{r.title}</p><p className="truncate text-xs text-muted-foreground">{`${r.type} · ${r.downloads} downloads`}</p></div></>} />
      <Drawer open={!!editing} onOpenChange={o => !o && close()} title={editing?.row ? `Edit ${editing.row.title}` : 'Add Resource'} description="Upload templates, notes, guides and e-books.">
        {editing && <ResourceForm row={editing.row}  onDone={close} />}
      </Drawer>
    </>
  );
}
