import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FileText, Library, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { ResourceCard } from '../../components/cards';
import { Page, Shimmer } from '../../components/motion';
import { EmptyState, FilterChips, PageHero, SearchBox } from '../../components/PageBits';
import { trackDownload } from '../../lib/content.functions';
import { resourcesQuery } from '../../lib/queries';
import { FILE_TAG, formatNum } from '../../lib/format';
import type { Resource } from '../../lib/types';

const TYPES = ['Resume Template', 'Interview Prep', 'Technical Notes', 'E-book', 'Excel', 'Programming Guide'];

export const Route = createFileRoute('/_site/resources')({
  validateSearch: z.object({ q: z.string().optional(), open: z.string().optional() }),
  head: () => ({ meta: [{ title: 'Resources — CareerHub' }] }),
  loader: ({ context }) => context.queryClient.query(resourcesQuery),
  pendingComponent: () => <div className="container mx-auto grid gap-5 px-4 pt-40 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Shimmer key={i} className="h-48" />)}</div>,
  component: ResourcesPage,
});

function ResourcesPage() {
  const { data } = useSuspenseQuery(resourcesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? '');
  const [type, setType] = useState('');
  const list = useMemo(() => data.filter(r => (!type || r.type === type) && (!q || `${r.title} ${r.type}`.toLowerCase().includes(q.toLowerCase()))), [data, q, type]);
  const open = data.find(r => r.id === search.open) ?? null;
  const setOpen = (id?: string) => navigate({ search: s => ({ ...s, open: id }), replace: true, resetScroll: false });
  return (
    <Page>
      <PageHero eyebrow="Resources" icon={<Library className="h-4 w-4" />} title={<>Free <span className="text-primary">learning resources</span></>} subtitle="Templates, notes, e-books and guides to sharpen your skills and ace interviews.">
        <SearchBox value={q} onChange={setQ} placeholder="Search resources" />
      </PageHero>
      <div className="container mx-auto px-4">
        <div className="mb-8"><FilterChips options={TYPES} value={type} onChange={setType} layoutId="res-type" /></div>
        <AnimatePresence mode="wait">
          <motion.div key={type} initial="hidden" animate="show" exit={{ opacity: 0, x: -20 }} variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map(r => (
              <motion.div key={r.id} variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}>
                <ResourceCard res={r} onOpen={() => setOpen(r.id)} />
              </motion.div>
            ))}
            {!list.length && <EmptyState title="Nothing here yet" text="Try another category." />}
          </motion.div>
        </AnimatePresence>
      </div>
      <PreviewModal res={open} onClose={() => setOpen(undefined)} />
    </Page>
  );
}

function PreviewModal({ res, onClose }: { res: Resource | null; onClose: () => void }) {
  const qc = useQueryClient();
  const dl = useMutation({
    mutationFn: () => trackDownload({ data: { id: res!.id } }),
    onSuccess: r => {
      if (r.url) window.open(r.url, '_blank', 'noopener');
      toast.success('Download started');
      return qc.invalidateQueries({ queryKey: ['resources'] });
    },
    onError: e => toast.error(e.message),
  });
  return (
    <Dialog open={!!res} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-2xl border-border bg-[#0E0E11]/95 backdrop-blur-xl sm:max-w-lg">
        {res && <>
          <div className="grid h-40 place-items-center rounded-xl border border-border bg-background grid-lines"><div className="text-center"><FileText className="mx-auto h-14 w-14 text-zinc-400" strokeWidth={1.25} /><p className="mt-2 font-mono text-xs text-sky-300">.{(FILE_TAG[res.type] ?? 'PDF').toLowerCase()}</p></div></div>
          <DialogHeader><DialogTitle>{res.title}</DialogTitle><DialogDescription>{res.type} · {formatNum(res.downloads)} downloads</DialogDescription></DialogHeader>
          <p className="text-sm text-muted-foreground">{res.description}</p>
          {res.hasFile ? (
            <Button className="btn-press rounded-full bg-primary text-primary-foreground" disabled={dl.isPending} onClick={() => dl.mutate()}>{dl.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}Download</Button>
          ) : <p className="rounded-xl bg-muted p-3 text-center text-sm text-muted-foreground">The file for this resource hasn't been uploaded yet.</p>}
        </>}
      </DialogContent>
    </Dialog>
  );
}
