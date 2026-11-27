import { z } from 'zod';
import { publicFn, signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

const has = (v: string | string[] | undefined | null, id: string) => [v ?? []].flat().includes(id);
const first = (v: string | string[] | undefined | null) => [v ?? []].flat()[0];

export const applyToOpening = signedInFn({ method: 'POST', description: 'Applies the signed-in user to a job or internship' })
  .validator(z.object({ kind: z.enum(['Job', 'Internship']), id: z.string(), note: z.string().max(2000).optional() }))
  .handler(async ({ data, context }) => {
    const item = data.kind === 'Job' ? await zite.jobs.findOne({ id: data.id }) : await zite.internships.findOne({ id: data.id });
    if (!item) throw new ZiteError('NOT_FOUND', 'That opening no longer exists');
    const field = data.kind === 'Job' ? 'job' : 'internship';
    const { records } = await zite.applications.findAll({ filters: { applicant: context.user.id, [field]: data.id }, limit: 1 });
    if (records.length) throw new ZiteError('CONFLICT', 'You have already applied to this one');
    await zite.applications.create({
      record: { title: `${item.title} — ${item.company}`, applicant: context.user.id, kind: data.kind, [field]: [data.id], status: 'Applied', note: data.note },
    });
    await zite.notifications.create({ record: { title: 'Application submitted', message: `Your application for ${item.title} at ${item.company} was received.`, tone: 'Success', recipient: context.user.id } });
    return { ok: true };
  });

export const requestCourse = signedInFn({ method: 'POST', description: 'Sends a course enrollment request for admin approval' })
  .validator(z.object({ courseId: z.string(), message: z.string().max(2000).optional() }))
  .handler(async ({ data, context }) => {
    const course = await zite.courses.findOne({ id: data.courseId });
    if (!course) throw new ZiteError('NOT_FOUND', 'Course not found');
    const { records } = await zite.courseRequests.findAll({ filters: { requester: context.user.id, course: data.courseId }, limit: 5 });
    if (records.some(r => r.status !== 'Rejected')) throw new ZiteError('CONFLICT', 'You already have a request for this course');
    await zite.courseRequests.create({ record: { title: course.title ?? 'Course', requester: context.user.id, course: [course.id], message: data.message, status: 'Pending', progress: 0 } });
    return { ok: true };
  });

export const myCourseStatus = publicFn({ method: 'GET', description: "The signed-in user's request status for one course" })
  .validator(z.object({ courseId: z.string() }))
  .handler(async ({ data, context }) => {
    if (!context.user) return null;
    const { records } = await zite.courseRequests.findAll({ filters: { requester: context.user.id, course: data.courseId }, sort: [{ field: 'requestedAt', direction: 'desc' }], limit: 1 });
    const r = records[0];
    return r ? { status: r.status ?? 'Pending', reason: r.rejectionReason ?? '' } : null;
  });

export const myAppliedIds = publicFn({ method: 'GET', description: 'Ids of openings the signed-in user applied to' })
  .handler(async ({ context }) => {
    if (!context.user) return [] as string[];
    const { records } = await zite.applications.findAll({ filters: { applicant: context.user.id }, limit: 1000 });
    return records.flatMap(r => [...[r.job ?? []].flat(), ...[r.internship ?? []].flat()]);
  });

export const getMyDashboard = signedInFn({ method: 'GET', description: "The signed-in user's applications, courses and notifications" })
  .handler(async ({ context }) => {
    const uid = context.user.id;
    const [apps, reqs, notes] = await Promise.all([
      zite.applications.findAll({ filters: { applicant: uid }, sort: [{ field: 'appliedAt', direction: 'desc' }], limit: 200 }),
      zite.courseRequests.findAll({ filters: { requester: uid }, sort: [{ field: 'requestedAt', direction: 'desc' }], limit: 200 }),
      zite.notifications.findAll({ filters: { recipient: uid }, sort: [{ field: 'createdAt', direction: 'desc' }], limit: 50 }),
    ]);
    return {
      applications: apps.records.map(a => ({ id: a.id, title: a.title ?? '', kind: a.kind ?? 'Job', status: a.status ?? 'Applied', appliedAt: a.appliedAt ?? '' })),
      courses: reqs.records.map(r => ({ id: r.id, courseId: first(r.course) ?? '', title: r.title ?? '', status: r.status ?? 'Pending', reason: r.rejectionReason ?? '', progress: r.progress ?? 0, requestedAt: r.requestedAt ?? '' })),
      notifications: notes.records.map(n => ({ id: n.id, title: n.title ?? '', message: n.message ?? '', tone: n.tone ?? 'Info', read: Boolean(n.read), createdAt: n.createdAt ?? '' })),
    };
  });

export const updateProgress = signedInFn({ method: 'POST', description: 'Updates progress on an approved course' })
  .validator(z.object({ id: z.string(), progress: z.number().min(0).max(100) }))
  .handler(async ({ data, context }) => {
    const r = await zite.courseRequests.findOne({ id: data.id });
    if (!r || !has(r.requester, context.user.id) || r.status !== 'Approved') throw new ZiteError('NOT_FOUND', 'Course not found');
    await zite.courseRequests.update({ id: r.id, record: { progress: Math.round(data.progress) } });
  });

export const markNotificationsRead = signedInFn({ method: 'POST', description: "Marks the signed-in user's notifications as read" })
  .validator(z.object({ ids: z.array(z.string()).max(100) }))
  .handler(async ({ data, context }) => {
    const { records } = await zite.notifications.findAll({ filters: { recipient: context.user.id, read: false }, limit: 200 });
    await Promise.all(records.filter(n => data.ids.includes(n.id)).map(n => zite.notifications.update({ id: n.id, record: { read: true } })));
  });
