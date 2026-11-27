import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion';
import { ChevronDown, Eye, GripVertical, Link2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@project/components/lib/utils';
import { CATEGORIES } from '../../lib/categories';
import { serializeModules, type Module } from '../../lib/curriculum';
import { saveCourse } from '../../lib/manage.functions';
import { courseSchema } from '../../lib/schemas';
import type { AdminCourse } from '../../lib/types';
import { CourseThumb } from '../cards';
import { DrawerBody, Pick, SaveButton, useDrawerForm } from './formKit';
import { areaCls, Field, ImageDrop, inputCls, Segmented, Toggle } from './kit';

type Mod = Module & { key: string };
let seq = 0;
const k = () => `m${++seq}`;

export function CourseForm({ row, prefill, onDone }: { row: AdminCourse | null; prefill?: { title: string; category: string; description?: string; level?: string }; onDone: () => void }) {
  const [mods, setMods] = useState<Mod[]>(() => (row?.modules ?? []).map(m => ({ ...m, key: k() })));
  const [preview, setPreview] = useState(false);
  const f = useDrawerForm({
    schema: courseSchema, kind: 'courses', onSaved: onDone,
    initial: { title: row?.title ?? prefill?.title ?? '', slug: row?.slug ?? '', category: row?.category ?? prefill?.category ?? '', subcategory: row?.subcategory ?? '', thumbnail: row?.thumbnail ?? '',
      summary: row?.summary ?? '', description: row?.description ?? prefill?.description ?? '', level: row?.level || (['Beginner', 'Intermediate', 'Advanced'].includes(prefill?.level ?? '') ? prefill?.level : '') || 'Beginner',
      duration: row?.duration ?? '', free: row?.free ?? true, price: row?.price ?? '', instructor: row?.instructor ?? '', curriculum: '', status: (row?.status as 'Published') ?? 'Draft' },
    save: values => saveCourse({ data: { id: row?.id, values: { ...values, curriculum: serializeModules(mods) } } }),
  });
  const { v, set, errors: e } = f;
  const card = { id: 'preview', title: v.title || 'Course title', category: v.category || 'IT & Software', duration: v.duration || '—', level: v.level || 'Beginner', thumbnail: v.thumbnail ?? '', description: v.description ?? '', curriculum: mods.map(m => m.title), modules: mods, free: Boolean(v.free), status: 'Draft', slug: '', subcategory: '', summary: '', instructor: '', price: '', createdAt: '' };
  return (
    <DrawerBody footer={<><button type="button" onClick={() => setPreview(p => !p)} className={cn('mr-auto flex h-10 items-center gap-2 rounded-xl border border-[#232329] px-3 text-sm', preview && 'border-primary/50 text-primary')}><Eye className="h-4 w-4" />Preview</button><Pick value={v.status ?? 'Draft'} onChange={s => set({ status: s as 'Draft' })} options={['Draft', 'Published']} /><SaveButton {...f} onClick={f.submit} /></>}>
      <AnimatePresence>{preview && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><div className="mx-auto max-w-xs overflow-hidden rounded-2xl border border-[#232329] bg-card"><CourseThumb course={card} className="aspect-video" /><div className="p-4"><p className="mono-label text-[10px] text-sky-300">{card.category}</p><p className="mt-1 font-semibold">{card.title}</p><p className="mt-1 text-xs text-muted-foreground">{card.duration} · {card.level} · {card.free ? 'Free' : v.price || 'Paid'}</p></div></div></motion.div>}</AnimatePresence>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label="Course title" error={e.title}><input className={inputCls} value={v.title} onChange={x => set({ title: x.target.value })} /></Field>
        <Field label="Slug" hint="Auto from title if blank"><input className={inputCls + ' font-mono'} value={v.slug} onChange={x => set({ slug: x.target.value })} placeholder="advanced-react" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category"><Pick value={v.category ?? ''} onChange={c => set({ category: c })} options={CATEGORIES.map(c => c.name)} /></Field>
        <Field label="Sub-category"><input className={inputCls} value={v.subcategory} onChange={x => set({ subcategory: x.target.value })} placeholder="e.g. Frontend" /></Field>
      </div>
      <Field label="Thumbnail"><ImageDrop value={v.thumbnail ?? ''} onChange={u => set({ thumbnail: u })} /></Field>
      <Field label="Short summary"><textarea rows={2} className={areaCls} value={v.summary} onChange={x => set({ summary: x.target.value })} /></Field>
      <Field label="Full description"><textarea rows={5} className={areaCls} value={v.description} onChange={x => set({ description: x.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Skill level"><Segmented id="course-level" options={['Beginner', 'Intermediate', 'Advanced'] as const} value={(v.level as 'Beginner') || 'Beginner'} onChange={l => set({ level: l })} /></Field>
        <Field label="Duration"><input className={inputCls} value={v.duration} onChange={x => set({ duration: x.target.value })} placeholder="6 Weeks" /></Field>
        <Field label="Access"><Toggle checked={Boolean(v.free)} onChange={c => set({ free: c })} label={v.free ? 'Free' : 'Paid'} />{!v.free && <input className={inputCls + ' mt-2'} value={v.price} onChange={x => set({ price: x.target.value })} placeholder="₹4,999" />}</Field>
        <Field label="Instructor / provider"><input className={inputCls} value={v.instructor} onChange={x => set({ instructor: x.target.value })} /></Field>
      </div>
      <Curriculum mods={mods} setMods={setMods} />
    </DrawerBody>
  );
}

function Curriculum({ mods, setMods }: { mods: Mod[]; setMods: (m: Mod[]) => void }) {
  const update = (key: string, p: Partial<Mod>) => setMods(mods.map(m => (m.key === key ? { ...m, ...p } : m)));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between"><span className="mono-label text-[10px]">Curriculum · {mods.length} modules</span>
        <button type="button" onClick={() => setMods([...mods, { key: k(), title: `Module ${mods.length + 1}`, lessons: [] }])} className="flex items-center gap-1 text-xs font-semibold text-primary"><Plus className="h-3.5 w-3.5" />Add module</button></div>
      <Reorder.Group axis="y" values={mods} onReorder={setMods} className="space-y-2">
        {mods.map((m, i) => <ModuleRow key={m.key} m={m} i={i} update={p => update(m.key, p)} remove={() => setMods(mods.filter(x => x.key !== m.key))} />)}
      </Reorder.Group>
      {!mods.length && <p className="rounded-xl border border-dashed border-[#232329] p-4 text-center text-xs text-muted-foreground">No modules yet.</p>}
    </div>
  );
}

function ModuleRow({ m, i, update, remove }: { m: Mod; i: number; update: (p: Partial<Mod>) => void; remove: () => void }) {
  const [open, setOpen] = useState(false);
  const drag = useDragControls();
  const setLesson = (j: number, p: Partial<Module['lessons'][number]>) => update({ lessons: m.lessons.map((l, x) => (x === j ? { ...l, ...p } : l)) });
  return (
    <Reorder.Item value={m} dragListener={false} dragControls={drag} className="rounded-xl border border-[#232329] bg-[#0A0A0C]">
      <div className="flex items-center gap-2 p-2">
        <button type="button" onPointerDown={ev => drag.start(ev)} className="cursor-grab touch-none text-muted-foreground" aria-label="Drag to reorder"><GripVertical className="h-4 w-4" /></button>
        <span className="font-mono text-[11px] text-primary">{String(i + 1).padStart(2, '0')}</span>
        <input value={m.title} onChange={x => update({ title: x.target.value })} className="flex-1 bg-transparent text-sm outline-none" placeholder="Module title" />
        <span className="text-[11px] text-muted-foreground">{m.lessons.length} lessons</span>
        <button type="button" onClick={() => setOpen(o => !o)} aria-label="Toggle lessons"><ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} /></button>
        <button type="button" onClick={remove} className="text-muted-foreground hover:text-red-300" aria-label="Remove module"><Trash2 className="h-4 w-4" /></button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="space-y-2 border-t border-[#232329] p-3">
              {m.lessons.map((l, j) => (
                <motion.div key={j} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input className={inputCls + ' h-9'} value={l.title} onChange={x => setLesson(j, { title: x.target.value })} placeholder={`Lesson ${j + 1}`} />
                  <div className="relative"><Link2 className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><input className={inputCls + ' h-9 pl-8'} value={l.url} onChange={x => setLesson(j, { url: x.target.value })} placeholder="Video / resource link" /></div>
                  <button type="button" onClick={() => update({ lessons: m.lessons.filter((_, x) => x !== j) })} className="text-muted-foreground hover:text-red-300" aria-label="Remove lesson"><Trash2 className="h-4 w-4" /></button>
                </motion.div>
              ))}
              <button type="button" onClick={() => update({ lessons: [...m.lessons, { title: '', url: '' }] })} className="flex items-center gap-1 text-xs font-semibold text-primary"><Plus className="h-3.5 w-3.5" />Add lesson</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}
