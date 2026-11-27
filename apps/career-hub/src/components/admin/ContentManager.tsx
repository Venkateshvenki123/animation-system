import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, LayoutGrid, MoreHorizontal, Pencil, Plus, Rows3, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { cn } from '@project/components/lib/utils';
import { deleteContent, duplicateContent } from '../../lib/manage.functions';
import { StatusBadge } from '../DashShell';
import { EmptyState } from '../PageBits';
import { Shimmer } from '../motion';

type Row = { id: string; title: string; status: string };
export type Col<T> = { label: string; render: (r: T) => ReactNode; className?: string };

export function ContentManager<T extends Row>({ kind, title, rows, columns, card, statuses, search, onEdit, addLabel }: {
  kind: 'jobs' | 'courses' | 'internships' | 'resources'; title: string; rows?: T[]; columns: Col<T>[]; card: (r: T) => ReactNode;
  statuses: string[]; search: (r: T) => string; onEdit: (r: T | null) => void; addLabel: string;
}) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(0);
  const [toDelete, setToDelete] = useState<T | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ['content'] }).then(() => qc.invalidateQueries({ queryKey: [kind] }));
  const del = useMutation({ mutationFn: (id: string) => deleteContent({ data: { kind, id } }), onSuccess: () => { toast.success('Deleted'); setToDelete(null); return refresh(); }, onError: e => toast.error(e.message) });
  const dup = useMutation({ mutationFn: (id: string) => duplicateContent({ data: { kind, id } }), onSuccess: () => { toast.success('Duplicated as a draft'); return refresh(); }, onError: e => toast.error(e.message) });
  const list = useMemo(() => (rows ?? []).filter(r => (status === 'All' || r.status === status) && (!q || search(r).toLowerCase().includes(q.toLowerCase()))), [rows, q, status]);
  const pages = Math.max(1, Math.ceil(list.length / 12));
  const shown = list.slice(page * 12, page * 12 + 12);
  const actions = (r: T) => (
    <DropdownMenu>
      <DropdownMenuTrigger className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground" aria-label="Actions"><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="border-[#232329] bg-[#0E0E11]">
        <DropdownMenuItem onClick={() => onEdit(r)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
        <DropdownMenuItem onClick={() => dup.mutate(r.id)}><Copy className="mr-2 h-4 w-4" />Duplicate</DropdownMenuItem>
        <DropdownMenuItem className="text-red-300" onClick={() => setToDelete(r)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold tracking-tight">{title}</h1><p className="text-sm text-muted-foreground">{rows?.length ?? 0} total</p></div>
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => onEdit(null)} className="btn-press flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" />{addLabel}</motion.button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-10 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#232329] bg-[#0E0E11] px-3 focus-within:border-primary/50"><Search className="h-4 w-4 text-muted-foreground" /><input value={q} onChange={e => { setQ(e.target.value); setPage(0); }} placeholder="Search…" className="flex-1 bg-transparent text-sm outline-none" /></div>
        <div className="flex rounded-xl border border-[#232329] bg-[#0E0E11] p-1">
          {['All', ...statuses].map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(0); }} className={cn('relative rounded-lg px-3 py-1 text-xs', status === s ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {status === s && <motion.span layoutId={`${kind}-status`} className="absolute inset-0 rounded-lg bg-primary" />}<span className="relative">{s}</span>
            </button>
          ))}
        </div>
        <div className="flex rounded-xl border border-[#232329] bg-[#0E0E11] p-1">
          {([['table', Rows3], ['grid', LayoutGrid]] as const).map(([v, I]) => <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} className={cn('grid h-8 w-8 place-items-center rounded-lg', view === v ? 'bg-white/10 text-foreground' : 'text-muted-foreground')}><I className="h-4 w-4" /></button>)}
        </div>
      </div>
      {!rows ? <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-14" />)}</div>
        : !list.length ? <EmptyState title="Nothing here yet" text="Adjust your filters or add a new one." />
        : view === 'table' ? (
          <div className="overflow-x-auto rounded-2xl border border-[#232329] bg-[#0E0E11]">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[#232329] text-left">{[...columns.map(c => c.label), 'Status', ''].map((l, i) => <th key={i} className="mono-label px-4 py-3 text-[10px] font-normal">{l}</th>)}</tr></thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((r, i) => (
                    <motion.tr key={r.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.02 } }} exit={{ opacity: 0 }} onClick={() => onEdit(r)}
                      className="cursor-pointer border-b border-[#232329] transition-colors last:border-0 hover:bg-white/[0.02] hover:shadow-[inset_3px_0_0_hsl(var(--primary))]">
                      {columns.map((c, j) => <td key={j} className={cn('px-4 py-3', c.className)}>{c.render(r)}</td>)}
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-2 py-3 text-right" onClick={e => e.stopPropagation()}>{actions(r)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        ) : (
          <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((r, i) => (
              <motion.div key={r.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.03 } }} className="card-lift group relative cursor-pointer overflow-hidden rounded-2xl border border-[#232329] bg-[#0E0E11]" onClick={() => onEdit(r)}>
                {card(r)}
                <div className="absolute right-2 top-2 flex items-center gap-1" onClick={e => e.stopPropagation()}><StatusBadge status={r.status} /><span className="rounded-lg bg-black/60">{actions(r)}</span></div>
              </motion.div>
            ))}
          </motion.div>
        )}
      {pages > 1 && <div className="flex items-center justify-end gap-2 text-sm"><span className="text-muted-foreground">Page {page + 1} of {pages}</span><button disabled={!page} onClick={() => setPage(p => p - 1)} className="rounded-lg border border-[#232329] px-3 py-1.5 disabled:opacity-40">Prev</button><button disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)} className="rounded-lg border border-[#232329] px-3 py-1.5 disabled:opacity-40">Next</button></div>}
      <AlertDialog open={!!toDelete} onOpenChange={o => !o && setToDelete(null)}>
        <AlertDialogContent className="border-[#232329] bg-[#0E0E11]">
          <AlertDialogHeader><AlertDialogTitle>Delete "{toDelete?.title}"?</AlertDialogTitle><AlertDialogDescription>This removes it from the public site permanently.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-red-500 text-white hover:bg-red-600" onClick={e => { e.preventDefault(); if (toDelete) del.mutate(toDelete.id); }}>{del.isPending ? 'Deleting…' : 'Delete'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
