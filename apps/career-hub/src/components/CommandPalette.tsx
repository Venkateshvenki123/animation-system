import { useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Briefcase, CornerDownLeft, FileText, Rocket, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@project/components/ui/command';
import { coursesQuery, internshipsQuery, jobsQuery, resourcesQuery } from '../lib/queries';

export const openCommandPalette = () => window.dispatchEvent(new Event('open-cmdk'));

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName));
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setOpen(o => !o); }
      if (e.key === 'Escape') setOpen(false);
    };
    const ev = () => setOpen(true);
    window.addEventListener('keydown', key);
    window.addEventListener('open-cmdk', ev);
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('open-cmdk', ev); };
  }, []);
  const jobs = useQuery({ ...jobsQuery, enabled: open });
  const courses = useQuery({ ...coursesQuery, enabled: open });
  const interns = useQuery({ ...internshipsQuery, enabled: open });
  const res = useQuery({ ...resourcesQuery, enabled: open });
  const go = (fn: () => void) => { setOpen(false); fn(); };
  const loading = jobs.isLoading || courses.isLoading;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div role="dialog" aria-label="Quick search" onClick={e => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(8px)', y: -10 }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }} className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0E0E11] shadow-2xl">
            <Command className="bg-transparent [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-input]]:h-14 [&_[cmdk-item]]:py-2.5">
              <CommandInput placeholder="Jump to any job, course, internship or resource…" autoFocus />
              <CommandList className="max-h-[55vh]">
                <CommandEmpty>{loading ? 'Loading…' : 'No matches.'}</CommandEmpty>
                <CommandGroup heading="Jobs">
                  {jobs.data?.slice(0, 30).map(j => <Item key={j.id} icon={<Briefcase />} title={j.title} meta={j.company} value={`job ${j.title} ${j.company} ${j.id}`} onSelect={() => go(() => navigate({ to: '/jobs', search: { job: j.id } }))} />)}
                </CommandGroup>
                <CommandGroup heading="Courses">
                  {courses.data?.slice(0, 30).map(c => <Item key={c.id} icon={<BookOpen />} title={c.title} meta={c.duration} value={`course ${c.title} ${c.category} ${c.id}`} onSelect={() => go(() => navigate({ to: '/courses/$id', params: { id: c.id } }))} />)}
                </CommandGroup>
                <CommandGroup heading="Internships">
                  {interns.data?.slice(0, 30).map(i => <Item key={i.id} icon={<Rocket />} title={i.title} meta={i.company} value={`internship ${i.title} ${i.company} ${i.id}`} onSelect={() => go(() => navigate({ to: '/internships', search: { q: i.title } }))} />)}
                </CommandGroup>
                <CommandGroup heading="Resources">
                  {res.data?.slice(0, 30).map(r => <Item key={r.id} icon={<FileText />} title={r.title} meta={r.type} value={`resource ${r.title} ${r.type} ${r.id}`} onSelect={() => go(() => navigate({ to: '/resources', search: { open: r.id } }))} />)}
                </CommandGroup>
              </CommandList>
            </Command>
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="flex items-center gap-1.5"><Search className="h-3 w-3" />Quick launcher</span>
              <span className="flex items-center gap-3"><span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" />open</span><span>esc close</span></span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Item({ icon, title, meta, value, onSelect }: { icon: React.ReactNode; title: string; meta: string; value: string; onSelect: () => void }) {
  return (
    <CommandItem value={value} onSelect={onSelect} className="group gap-3 rounded-lg data-[selected=true]:bg-white/5">
      <span className="text-muted-foreground group-data-[selected=true]:text-primary [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      <span className="flex-1 truncate">{title}</span>
      <span className="font-mono text-[11px] text-muted-foreground">{meta}</span>
    </CommandItem>
  );
}
