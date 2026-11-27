import type { CoursesRecordType, InternshipsRecordType, JobsRecordType, ResourcesRecordType } from 'zitejs/db';

export const toJob = (j: JobsRecordType) => ({
  id: j.id, title: j.title ?? 'Untitled role', company: j.company ?? '', location: j.location ?? '',
  experience: j.experience ?? '', salary: j.salary ?? '', workMode: j.workMode ?? '', category: j.category ?? '',
  description: j.description ?? '', applyUrl: j.applyUrl ?? '', featured: Boolean(j.featured), postedAt: j.postedAt ?? '',
});
export type Job = ReturnType<typeof toJob>;

export const toCourse = (c: CoursesRecordType) => ({
  id: c.id, title: c.title ?? 'Untitled course', category: c.category ?? '', duration: c.duration ?? '',
  level: c.level ?? '', thumbnail: c.thumbnail ?? '', description: c.description ?? '',
  curriculum: (c.curriculum ?? '').split('\n').map(s => s.trim()).filter(Boolean), free: Boolean(c.free),
});
export type Course = ReturnType<typeof toCourse>;

export const toInternship = (i: InternshipsRecordType) => ({
  id: i.id, title: i.title ?? 'Internship', company: i.company ?? '', duration: i.duration ?? '', stipend: i.stipend ?? '',
  location: i.location ?? '', workMode: i.workMode ?? '', category: i.category ?? '', deadline: i.deadline ?? '',
  description: i.description ?? '',
});
export type Internship = ReturnType<typeof toInternship>;

export const toResource = (r: ResourcesRecordType) => ({
  id: r.id, title: r.title ?? 'Resource', type: r.type ?? '', description: r.description ?? '',
  hasFile: Boolean(r.fileUrl), downloads: r.downloads ?? 0,
});
export type Resource = ReturnType<typeof toResource>;
