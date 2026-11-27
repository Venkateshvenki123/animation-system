import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { isLive, toCourse, toInternship, toJob, toResource } from './content.server';

export const getHomeData = publicFn({ method: 'GET', description: 'Featured jobs, courses, internships, resources and live platform counts for the homepage' })
  .handler(async () => {
    const [jobs, courses, internships, resources, stats] = await Promise.all([
      zite.jobs.findAll({ filters: { featured: true }, sort: [{ field: 'postedAt', direction: 'desc' }], limit: 12 }),
      zite.courses.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 10 }),
      zite.internships.findAll({ sort: [{ field: 'deadline', direction: 'asc' }], limit: 6 }),
      zite.resources.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 6 }),
      zite.sql({
        query: `SELECT (SELECT COUNT(*) FROM "Jobs") AS jobs, (SELECT COUNT(*) FROM "Courses" WHERE "free" = true) AS courses,
          (SELECT COUNT(*) FROM "Internships") AS internships, (SELECT COUNT(*) FROM "Resources") AS resources,
          (SELECT COUNT(DISTINCT u) FROM (SELECT jsonb_array_elements_text("requester") AS u FROM "CourseRequests" WHERE "status" = 'Approved') t) AS learners`,
      }),
    ]);
    const r = stats.rows[0] ?? {};
    return {
      jobs: jobs.records.map(toJob).filter(isLive),
      courses: courses.records.map(toCourse).filter(isLive),
      internships: internships.records.map(toInternship).filter(isLive),
      resources: resources.records.map(toResource).filter(isLive),
      stats: {
        jobs: Number(r.jobs ?? 0), courses: Number(r.courses ?? 0), internships: Number(r.internships ?? 0),
        resources: Number(r.resources ?? 0), learners: Number(r.learners ?? 0),
      },
    };
  });

export const listJobs = publicFn({ method: 'GET', description: 'All job listings for the jobs page' })
  .handler(async () => {
    const { records } = await zite.jobs.findAll({ sort: [{ field: 'postedAt', direction: 'desc' }], limit: 1000 });
    return records.map(toJob).filter(isLive);
  });

export const listCourses = publicFn({ method: 'GET', description: 'All courses for the courses page' })
  .handler(async () => {
    const { records } = await zite.courses.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 1000 });
    return records.map(toCourse).filter(isLive);
  });

export const getCourse = publicFn({ method: 'GET', description: 'One course with its curriculum' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const course = await zite.courses.findOne({ id: data.id });
    const c = course ? toCourse(course) : null;
    return c && isLive(c) ? c : null;
  });

export const listInternships = publicFn({ method: 'GET', description: 'All internships for the internships page' })
  .handler(async () => {
    const { records } = await zite.internships.findAll({ sort: [{ field: 'deadline', direction: 'asc' }], limit: 1000 });
    return records.map(toInternship).filter(isLive);
  });

export const listResources = publicFn({ method: 'GET', description: 'All learning resources' })
  .handler(async () => {
    const { records } = await zite.resources.findAll({ sort: [{ field: 'createdAt', direction: 'desc' }], limit: 1000 });
    return records.map(toResource).filter(isLive);
  });

export const trackDownload = publicFn({ method: 'POST', description: 'Counts a resource download and returns its file link' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const res = await zite.resources.findOne({ id: data.id });
    if (!res || res.status === 'Draft') throw new ZiteError('NOT_FOUND', 'Resource not found');
    if (res.visibility === 'Logged-in Users Only' && !context.user) throw new ZiteError('UNAUTHORIZED', 'Sign in to download this resource');
    await zite.resources.update({ id: res.id, record: { downloads: (res.downloads ?? 0) + 1 } });
    return { url: res.fileUrl ?? null };
  });

export const subscribeNewsletter = publicFn({ method: 'POST', description: 'Adds an email to the newsletter list' })
  .validator(z.object({ email: z.email() }))
  .handler(async ({ data }) => {
    await zite.newsletterSubscribers.bulkCreate({ records: [{ email: data.email.toLowerCase() }], matchOn: ['email'] });
    return { ok: true };
  });

export const sendContactMessage = publicFn({ method: 'POST', description: 'Saves a message from the contact page' })
  .validator(z.object({ name: z.string().min(1).max(120), email: z.email(), subject: z.string().min(1).max(200), message: z.string().min(5).max(5000) }))
  .handler(async ({ data }) => {
    await zite.contactMessages.create({ record: data });
    return { ok: true };
  });
