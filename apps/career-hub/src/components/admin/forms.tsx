import { CATEGORIES } from '../../lib/categories';
import { saveInternship, saveJob, saveResource } from '../../lib/manage.functions';
import { internshipSchema, jobSchema, resourceSchema } from '../../lib/schemas';
import type { AdminInternship, AdminJob, AdminResource } from '../../lib/types';
import { DrawerBody, Pick, SaveButton, splitTags, useDrawerForm } from './formKit';
import { areaCls, ChipInput, DateField, Field, FileDrop, ImageDrop, inputCls, Segmented, Toggle } from './kit';

const CATS = CATEGORIES.map(c => c.name);
const MODES = ['Remote', 'Hybrid', 'On-site'] as const;
const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-4 sm:grid-cols-2">{children}</div>;

export function JobForm({ row, onDone }: { row: AdminJob | null; onDone: () => void }) {
  const f = useDrawerForm({
    schema: jobSchema, kind: 'jobs', onSaved: onDone,
    initial: { title: row?.title ?? '', company: row?.company ?? '', logo: row?.logo ?? '', category: row?.category ?? '', location: row?.location ?? '', workMode: row?.workMode || 'Remote',
      employmentType: row?.employmentType || 'Full-time', experience: row?.experience ?? '', salary: row?.salary ?? '', skills: row?.skills.join(', ') ?? '', description: row?.description ?? '',
      responsibilities: row?.responsibilities ?? '', requirements: row?.requirements ?? '', applyUrl: row?.applyUrl ?? '', deadline: row?.deadline ?? '', featured: row?.featured ?? false, status: (row?.status as 'Published') ?? 'Draft' },
    save: values => saveJob({ data: { id: row?.id, values } }),
  });
  const { v, set, errors: e } = f;
  const disclosed = v.salary !== 'Not Disclosed';
  const internal = !v.applyUrl;
  return (
    <DrawerBody footer={<><Pick value={v.status ?? 'Draft'} onChange={s => set({ status: s as 'Draft' })} options={['Draft', 'Published', 'Closed']} /><SaveButton {...f} onClick={f.submit} /></>}>
      <Field label="Job title" error={e.title}><input className={inputCls} value={v.title} onChange={x => set({ title: x.target.value })} placeholder="e.g. Junior Data Analyst" /></Field>
      <div className="grid gap-4 sm:grid-cols-[96px_1fr]"><Field label="Logo"><ImageDrop square value={v.logo ?? ''} onChange={u => set({ logo: u })} /></Field><Field label="Company" error={e.company}><input className={inputCls} value={v.company} onChange={x => set({ company: x.target.value })} /></Field></div>
      <Grid>
        <Field label="Category"><Pick value={v.category ?? ''} onChange={c => set({ category: c })} options={CATS} /></Field>
        <Field label="Location"><input className={inputCls} value={v.location} onChange={x => set({ location: x.target.value })} placeholder="Bengaluru, India" /></Field>
        <Field label="Work mode"><Segmented id="job-mode" options={MODES} value={(v.workMode as (typeof MODES)[number]) || 'Remote'} onChange={m => set({ workMode: m })} /></Field>
        <Field label="Employment type"><Pick value={v.employmentType ?? ''} onChange={c => set({ employmentType: c })} options={['Full-time', 'Part-time', 'Contract']} /></Field>
        <Field label="Experience"><Pick value={v.experience ?? ''} onChange={c => set({ experience: c })} options={['Fresher', '0-2 Years', '3-5 Years', '5+ Years']} /></Field>
        <Field label="Salary range">
          {disclosed && <input className={inputCls} value={v.salary} onChange={x => set({ salary: x.target.value })} placeholder="₹4-6 LPA" />}
          <div className="pt-2"><Toggle checked={!disclosed} onChange={c => set({ salary: c ? 'Not Disclosed' : '' })} label="Not disclosed" /></div>
        </Field>
      </Grid>
      <Field label="Key skills"><ChipInput value={splitTags(v.skills ?? '')} onChange={t => set({ skills: t.join(', ') })} placeholder="Type a skill and press Enter" /></Field>
      <Field label="Job description"><textarea rows={4} className={areaCls} value={v.description} onChange={x => set({ description: x.target.value })} /></Field>
      <Grid>
        <Field label="Responsibilities"><textarea rows={4} className={areaCls} value={v.responsibilities} onChange={x => set({ responsibilities: x.target.value })} placeholder="One per line" /></Field>
        <Field label="Requirements"><textarea rows={4} className={areaCls} value={v.requirements} onChange={x => set({ requirements: x.target.value })} placeholder="One per line" /></Field>
      </Grid>
      <Grid>
        <Field label="Application" hint={internal ? 'Candidates apply on CareerHub' : undefined}>
          <Toggle checked={internal} onChange={c => set({ applyUrl: c ? '' : 'https://' })} label="Internal apply" />
          {!internal && <input className={inputCls + ' mt-2'} value={v.applyUrl} onChange={x => set({ applyUrl: x.target.value })} placeholder="https://company.com/careers/…" />}
        </Field>
        <Field label="Application deadline"><DateField value={v.deadline ?? ''} onChange={d => set({ deadline: d })} /></Field>
      </Grid>
      <Toggle checked={Boolean(v.featured)} onChange={c => set({ featured: c })} label="Featured — pin to the homepage" />
    </DrawerBody>
  );
}

const PERKS = ['Certificate', 'PPO opportunity', 'Flexible hours', 'Letter of recommendation', 'Mentorship'];

export function InternshipForm({ row, prefill, onDone }: { row: AdminInternship | null; prefill?: { title: string; category: string; description?: string }; onDone: () => void }) {
  const f = useDrawerForm({
    schema: internshipSchema, kind: 'internships', onSaved: onDone,
    initial: { title: row?.title ?? prefill?.title ?? '', company: row?.company ?? '', logo: row?.logo ?? '', category: row?.category ?? prefill?.category ?? '', workMode: row?.workMode || 'Remote', location: row?.location ?? '',
      duration: row?.duration ?? '', stipend: row?.stipend ?? '', skills: row?.skills.join(', ') ?? '', perks: row?.perks.join(', ') ?? '', eligibility: row?.eligibility ?? '',
      description: row?.description ?? prefill?.description ?? '', deadline: row?.deadline ?? '', status: (row?.status as 'Open') ?? (prefill ? 'Draft' : 'Open') },
    save: values => saveInternship({ data: { id: row?.id, values } }),
  });
  const { v, set, errors: e } = f;
  const perks = splitTags(v.perks ?? '');
  const unpaid = v.stipend === 'Unpaid';
  return (
    <DrawerBody footer={<><Pick value={v.status ?? 'Open'} onChange={s => set({ status: s as 'Open' })} options={['Draft', 'Open', 'Closing Soon', 'Closed']} /><SaveButton {...f} onClick={f.submit} /></>}>
      <Field label="Internship title" error={e.title}><input className={inputCls} value={v.title} onChange={x => set({ title: x.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-[96px_1fr]"><Field label="Logo"><ImageDrop square value={v.logo ?? ''} onChange={u => set({ logo: u })} /></Field><Field label="Company" error={e.company}><input className={inputCls} value={v.company} onChange={x => set({ company: x.target.value })} /></Field></div>
      <Grid>
        <Field label="Category"><Pick value={v.category ?? ''} onChange={c => set({ category: c })} options={CATS} /></Field>
        <Field label="Location"><input className={inputCls} value={v.location} onChange={x => set({ location: x.target.value })} /></Field>
        <Field label="Work mode"><Segmented id="int-mode" options={MODES} value={(v.workMode as (typeof MODES)[number]) || 'Remote'} onChange={m => set({ workMode: m })} /></Field>
        <Field label="Duration"><Pick value={v.duration ?? ''} onChange={c => set({ duration: c })} options={['1 Month', '2 Months', '3 Months', '6 Months']} /></Field>
        <Field label="Stipend">
          {!unpaid && <input className={inputCls} value={v.stipend} onChange={x => set({ stipend: x.target.value })} placeholder="₹15,000/month" />}
          <div className="pt-2"><Toggle checked={unpaid} onChange={c => set({ stipend: c ? 'Unpaid' : '' })} label="Unpaid" /></div>
        </Field>
        <Field label="Application deadline"><DateField value={v.deadline ?? ''} onChange={d => set({ deadline: d })} /></Field>
      </Grid>
      <Field label="Required skills"><ChipInput value={splitTags(v.skills ?? '')} onChange={t => set({ skills: t.join(', ') })} placeholder="Type a skill and press Enter" /></Field>
      <Field label="Perks">
        <div className="flex flex-wrap gap-2">{PERKS.map(p => { const on = perks.includes(p); return <button type="button" key={p} onClick={() => set({ perks: (on ? perks.filter(x => x !== p) : [...perks, p]).join(', ') })} className={on ? 'rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs text-primary' : 'rounded-full border border-[#232329] px-3 py-1 text-xs text-muted-foreground hover:text-foreground'}>{p}</button>; })}</div>
      </Field>
      <Field label="Eligibility"><textarea rows={3} className={areaCls} value={v.eligibility} onChange={x => set({ eligibility: x.target.value })} placeholder="Final-year students, freshers…" /></Field>
      <Field label="Description"><textarea rows={4} className={areaCls} value={v.description} onChange={x => set({ description: x.target.value })} /></Field>
    </DrawerBody>
  );
}

const RTYPES = ['Resume Template', 'Interview Prep', 'Technical Notes', 'E-book', 'Excel', 'Programming Guide'];

export function ResourceForm({ row, onDone }: { row: AdminResource | null; onDone: () => void }) {
  const f = useDrawerForm({
    schema: resourceSchema, kind: 'resources', onSaved: onDone,
    initial: { title: row?.title ?? '', type: row?.type ?? '', category: row?.category ?? '', thumbnail: row?.thumbnail ?? '', fileUrl: '', fileSize: row?.fileSize ?? '',
      description: row?.description ?? '', takeaways: row?.takeaways ?? '', visibility: (row?.visibility as 'Public') ?? 'Public', status: (row?.status as 'Published') ?? 'Draft' },
    save: values => saveResource({ data: { id: row?.id, values } }),
  });
  const { v, set, errors: e } = f;
  return (
    <DrawerBody footer={<><Pick value={v.status ?? 'Draft'} onChange={s => set({ status: s as 'Draft' })} options={['Draft', 'Published']} /><SaveButton {...f} onClick={f.submit} /></>}>
      <Field label="Resource title" error={e.title}><input className={inputCls} value={v.title} onChange={x => set({ title: x.target.value })} /></Field>
      <Grid>
        <Field label="Resource type"><Pick value={v.type ?? ''} onChange={c => set({ type: c })} options={RTYPES} /></Field>
        <Field label="Category tag"><Pick value={v.category ?? ''} onChange={c => set({ category: c })} options={CATS} /></Field>
      </Grid>
      <Field label="Cover / preview"><ImageDrop value={v.thumbnail ?? ''} onChange={u => set({ thumbnail: u })} /></Field>
      <Field label="Downloadable file" hint={row?.hasFile && !v.fileUrl ? 'A file is already attached — upload or paste a link to replace it.' : v.fileSize ? `Size: ${v.fileSize}` : undefined}>
        <FileDrop value={v.fileUrl ?? ''} onChange={(u, size) => set({ fileUrl: u, fileSize: size ?? v.fileSize })} />
        <input className={inputCls + ' mt-2'} value={v.fileUrl} onChange={x => set({ fileUrl: x.target.value })} placeholder="…or paste an external URL" />
      </Field>
      <Field label="Short description"><textarea rows={3} className={areaCls} value={v.description} onChange={x => set({ description: x.target.value })} /></Field>
      <Field label="Key takeaways"><textarea rows={4} className={areaCls} value={v.takeaways} onChange={x => set({ takeaways: x.target.value })} placeholder="One per line" /></Field>
    </DrawerBody>
  );
}
