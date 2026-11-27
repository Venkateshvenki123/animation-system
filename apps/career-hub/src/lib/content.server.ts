import type { CoursesRecordType, InternshipsRecordType, JobsRecordType, ResourcesRecordType } from 'zitejs/db';

const tags = (s?: string | null) => (s ?? '').split(',').map(t => t.trim()).filter(Boolean);

export const toJob = (j: JobsRecordType) => ({
  id: j.id, title: j.title ?? 'Untitled role', company: j.company ?? '', location: j.location ?? '',
  experience: j.experience ?? '', salary: j.salary ?? '', workMode: j.workMode ?? '', category: j.category ?? '',
  description: j.description ?? '', applyUrl: j.applyUrl ?? '', featured: Boolean(j.featured), postedAt: j.postedAt ?? '',
  status: j.status ?? 'Published', logo: j.companyLogo ?? '', employmentType: j.employmentType ?? '', skills: tags(j.skills),
  responsibilities: j.responsibilities ?? '', requirements: j.requirements ?? '', deadline: j.deadline ?? '',
});
export type Job = ReturnType<typeof toJob>;

import { parseModules } from './curriculum';

export const toCourse = (c: CoursesRecordType) => {
  const modules = parseModules(c.curriculum);
  return {
    id: c.id, title: c.title ?? 'Untitled course', category: c.category ?? '', duration: c.duration ?? '',
    level: c.level ?? '', thumbnail: c.thumbnail ?? '', description: c.description ?? '',
    curriculum: modules.map(m => m.title), modules, free: Boolean(c.free),
    status: c.status ?? 'Published', slug: c.slug ?? '', subcategory: c.subcategory ?? '', summary: c.summary ?? '',
    instructor: c.instructor ?? '', price: c.price ?? '', createdAt: c.createdAt ?? '',
  };
};
export type Course = ReturnType<typeof toCourse>;

export const toInternship = (i: InternshipsRecordType) => ({
  id: i.id, title: i.title ?? 'Internship', company: i.company ?? '', duration: i.duration ?? '', stipend: i.stipend ?? '',
  location: i.location ?? '', workMode: i.workMode ?? '', category: i.category ?? '', deadline: i.deadline ?? '',
  description: i.description ?? '', status: i.status ?? 'Open', logo: i.companyLogo ?? '', skills: tags(i.skills),
  perks: tags(i.perks), eligibility: i.eligibility ?? '', createdAt: i.createdAt ?? '',
});
export type Internship = ReturnType<typeof toInternship>;

export const toResource = (r: ResourcesRecordType) => ({
  id: r.id, title: r.title ?? 'Resource', type: r.type ?? '', description: r.description ?? '',
  hasFile: Boolean(r.fileUrl), downloads: r.downloads ?? 0, status: r.status ?? 'Published', category: r.category ?? '',
  thumbnail: r.thumbnail ?? '', takeaways: r.takeaways ?? '', fileSize: r.fileSize ?? '', visibility: r.visibility ?? 'Public',
  createdAt: r.createdAt ?? '',
});
export type Resource = ReturnType<typeof toResource>;

export const isLive = (s: { status: string }) => s.status !== 'Draft' && s.status !== 'Closed';
