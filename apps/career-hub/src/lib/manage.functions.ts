import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireAdmin } from './admin.server';
import { toCourse, toInternship, toJob, toResource } from './content.server';
import { courseSchema, internshipSchema, jobSchema, resourceSchema } from './schemas';

const dateOrNull = (v?: string) => (v ? v : null);

export const adminListContent = signedInFn({ method: 'GET', description: 'Every job, course, internship and resource including drafts, for admins' })
  .handler(async ({ context }) => {
    await requireAdmin(context.user.email);
    const [j, c, i, r] = await Promise.all([
      zite.jobs.findAll({ sort: [{ field: 'postedAt', direction: 'desc' }], limit: 2000 }),
      zite.courses.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 2000 }),
      zite.internships.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 2000 }),
      zite.resources.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 2000 }),
    ]);
    return { jobs: j.records.map(toJob), courses: c.records.map(toCourse), internships: i.records.map(toInternship), resources: r.records.map(toResource) };
  });

export const saveJob = signedInFn({ method: 'POST', description: 'Creates or updates a job listing' })
  .validator(z.object({ id: z.string().optional(), values: jobSchema }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const v = data.values;
    const record = { title: v.title, company: v.company, companyLogo: v.logo, category: v.category, location: v.location, workMode: v.workMode, employmentType: v.employmentType,
      experience: v.experience, salary: v.salary, skills: v.skills, description: v.description, responsibilities: v.responsibilities, requirements: v.requirements,
      applyUrl: v.applyUrl, deadline: dateOrNull(v.deadline), featured: v.featured, status: v.status };
    const r = data.id ? await zite.jobs.update({ id: data.id, record }) : await zite.jobs.create({ record });
    return { id: r.id };
  });

export const saveCourse = signedInFn({ method: 'POST', description: 'Creates or updates a course' })
  .validator(z.object({ id: z.string().optional(), values: courseSchema }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const v = data.values;
    const record = { ...v, slug: v.slug || v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
    const r = data.id ? await zite.courses.update({ id: data.id, record }) : await zite.courses.create({ record });
    return { id: r.id };
  });

export const saveInternship = signedInFn({ method: 'POST', description: 'Creates or updates an internship' })
  .validator(z.object({ id: z.string().optional(), values: internshipSchema }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const { logo, deadline, ...v } = data.values;
    const record = { ...v, companyLogo: logo, deadline: dateOrNull(deadline) };
    const r = data.id ? await zite.internships.update({ id: data.id, record }) : await zite.internships.create({ record });
    return { id: r.id };
  });

export const saveResource = signedInFn({ method: 'POST', description: 'Creates or updates a career resource' })
  .validator(z.object({ id: z.string().optional(), values: resourceSchema }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const { fileUrl, ...rest } = data.values;
    const record = fileUrl ? data.values : rest;
    const r = data.id ? await zite.resources.update({ id: data.id, record }) : await zite.resources.create({ record });
    return { id: r.id };
  });

const kind = z.enum(['jobs', 'courses', 'internships', 'resources']);

export const deleteContent = signedInFn({ method: 'POST', description: 'Deletes a job, course, internship or resource' })
  .validator(z.object({ kind, id: z.string() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    await zite[data.kind].delete({ id: data.id });
  });

export const duplicateContent = signedInFn({ method: 'POST', description: 'Copies a job, course, internship or resource as a draft' })
  .validator(z.object({ kind, id: z.string() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const copyOf = (t?: string) => `${t ?? 'Untitled'} (copy)`;
    if (data.kind === 'jobs') {
      const { id, postedAt, applications, ...rest } = (await zite.jobs.findOne({ id: data.id })) ?? fail();
      void id; void postedAt; void applications;
      await zite.jobs.create({ record: { ...rest, title: copyOf(rest.title), status: 'Draft', featured: false } });
    } else if (data.kind === 'courses') {
      const { id, createdAt, courseRequests, ...rest } = (await zite.courses.findOne({ id: data.id })) ?? fail();
      void id; void createdAt; void courseRequests;
      await zite.courses.create({ record: { ...rest, title: copyOf(rest.title), slug: '', status: 'Draft' } });
    } else if (data.kind === 'internships') {
      const { id, createdAt, applications, ...rest } = (await zite.internships.findOne({ id: data.id })) ?? fail();
      void id; void createdAt; void applications;
      await zite.internships.create({ record: { ...rest, title: copyOf(rest.title), status: 'Draft' } });
    } else {
      const { id, createdAt, downloads, ...rest } = (await zite.resources.findOne({ id: data.id })) ?? fail();
      void id; void createdAt; void downloads;
      await zite.resources.create({ record: { ...rest, title: copyOf(rest.title), status: 'Draft', downloads: 0 } });
    }
  });

function fail(): never { throw new ZiteError('NOT_FOUND', 'Item not found'); }

export const listPeople = signedInFn({ method: 'GET', description: 'Registered users, newsletter subscribers and contact messages for admins' })
  .handler(async ({ context }) => {
    await requireAdmin(context.user.email);
    const [users, subs, msgs, admins] = await Promise.all([
      zite.auth.findAllUsers({ appIds: ['cavvqlgvhb'], limit: 500 }),
      zite.newsletterSubscribers.findAll({ sort: [{ field: 'subscribedAt', direction: 'desc' }], limit: 1000 }),
      zite.contactMessages.findAll({ sort: [{ field: 'receivedAt', direction: 'desc' }], limit: 200 }),
      zite.admins.findAll({ limit: 100 }),
    ]);
    return {
      users: users.records.map(u => ({ id: u.id, name: u.name || u.email, email: u.email, image: u.image })),
      subscribers: subs.records.map(s => ({ id: s.id, email: s.email ?? '', at: s.subscribedAt ?? '' })),
      messages: msgs.records.map(m => ({ id: m.id, name: m.name ?? '', email: m.email ?? '', subject: m.subject ?? '', message: m.message ?? '', at: m.receivedAt ?? '' })),
      admins: admins.records.map(a => ({ id: a.id, email: a.email ?? '' })),
    };
  });

export const addAdmin = signedInFn({ method: 'POST', description: 'Grants admin access to an email address' })
  .validator(z.object({ email: z.email() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    await zite.admins.bulkCreate({ records: [{ email: data.email.toLowerCase() }], matchOn: ['email'] });
  });

export const removeAdmin = signedInFn({ method: 'POST', description: 'Revokes admin access (not your own)' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const a = await zite.admins.findOne({ id: data.id });
    if (!a) throw new ZiteError('NOT_FOUND', 'Admin not found');
    if (a.email === context.user.email.toLowerCase()) throw new ZiteError('BAD_REQUEST', "You can't remove yourself");
    await zite.admins.delete({ id: a.id });
  });
