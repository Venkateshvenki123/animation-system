import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { isAdminEmail, requireAdmin } from './admin.server';

export const getAdminAccess = signedInFn({ method: 'GET', description: 'Whether the signed-in user is an admin, and whether admin access can still be claimed' })
  .handler(async ({ context }) => {
    const [isAdmin, any] = await Promise.all([isAdminEmail(context.user.email), zite.admins.findAll({ limit: 1 })]);
    return { isAdmin, canClaim: !isAdmin && any.records.length === 0 };
  });

export const claimAdmin = signedInFn({ method: 'POST', description: 'Makes the first signed-in user an admin when no admins exist yet' })
  .handler(async ({ context }) => {
    const any = await zite.admins.findAll({ limit: 1 });
    if (any.records.length) throw new ZiteError('FORBIDDEN', 'An admin already exists — ask them to add you');
    await zite.admins.create({ record: { email: context.user.email.toLowerCase() } });
    return { ok: true };
  });

export const getAdminOverview = signedInFn({ method: 'GET', description: 'Platform counts, charts and recent applications for admins' })
  .handler(async ({ context }) => {
    await requireAdmin(context.user.email);
    const [counts, byCat, trend, apps] = await Promise.all([
      zite.sql({ query: `SELECT (SELECT COUNT(*) FROM "Jobs") jobs, (SELECT COUNT(*) FROM "Courses") courses, (SELECT COUNT(*) FROM "Internships") internships,
        (SELECT COUNT(*) FROM "Applications") applications, (SELECT COUNT(*) FROM "CourseRequests" WHERE "status"='Pending') pending,
        (SELECT COUNT(*) FROM "NewsletterSubscribers") subscribers, (SELECT COALESCE(SUM("downloads"),0) FROM "Resources") downloads` }),
      zite.sql({ query: `SELECT "category" AS name, COUNT(*)::int AS value FROM "Jobs" WHERE "category" IS NOT NULL GROUP BY 1 ORDER BY 2 DESC` }),
      zite.sql({ query: `SELECT to_char(d, 'DD Mon') AS day,
        (SELECT COUNT(*)::int FROM "Applications" a WHERE a."appliedAt"::date = d::date) AS applications,
        (SELECT COUNT(*)::int FROM "CourseRequests" c WHERE c."requestedAt"::date = d::date) AS requests
        FROM generate_series(current_date - 13, current_date, interval '1 day') d ORDER BY d` }),
      zite.sql({ query: `SELECT a."id", a."title", a."kind", a."status", a."appliedAt", u."name", u."email"
        FROM "Applications" a LEFT JOIN "ziteUsers" u ON a."applicant" ? u."id"::text ORDER BY a."appliedAt" DESC LIMIT 100` }),
    ]);
    const c = counts.rows[0] ?? {};
    return {
      counts: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Number(v ?? 0)])) as Record<'jobs' | 'courses' | 'internships' | 'applications' | 'pending' | 'subscribers' | 'downloads', number>,
      byCategory: byCat.rows.map(r => ({ name: String(r.name), value: Number(r.value) })),
      trend: trend.rows.map(r => ({ day: String(r.day), applications: Number(r.applications), requests: Number(r.requests) })),
      applications: apps.rows.map(r => ({ id: String(r.id), title: String(r.title ?? ''), kind: String(r.kind ?? ''), status: String(r.status ?? 'Applied'), appliedAt: String(r.appliedAt ?? ''), name: String(r.name ?? r.email ?? 'Unknown'), email: String(r.email ?? '') })),
    };
  });

export const listCourseRequests = signedInFn({ method: 'GET', description: 'All course enrollment requests with requester details' })
  .handler(async ({ context }) => {
    await requireAdmin(context.user.email);
    const { rows } = await zite.sql({ query: `SELECT r."id", r."title", r."status", r."message", r."rejectionReason", r."requestedAt", u."name", u."email"
      FROM "CourseRequests" r LEFT JOIN "ziteUsers" u ON r."requester" ? u."id"::text ORDER BY r."requestedAt" DESC LIMIT 500` });
    return rows.map(r => ({ id: String(r.id), title: String(r.title ?? ''), status: String(r.status ?? 'Pending'), message: String(r.message ?? ''), reason: String(r.rejectionReason ?? ''), requestedAt: String(r.requestedAt ?? ''), name: String(r.name ?? r.email ?? 'Unknown'), email: String(r.email ?? '') }));
  });

export const decideCourseRequest = signedInFn({ method: 'POST', description: 'Approves or rejects a course request and notifies the requester' })
  .validator(z.object({ id: z.string(), decision: z.enum(['Approved', 'Rejected']), reason: z.string().max(2000).optional() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const r = await zite.courseRequests.findOne({ id: data.id });
    if (!r) throw new ZiteError('NOT_FOUND', 'Request not found');
    if (data.decision === 'Rejected' && !data.reason?.trim()) throw new ZiteError('BAD_REQUEST', 'Please give a reason');
    await zite.courseRequests.update({ id: r.id, record: { status: data.decision, rejectionReason: data.decision === 'Rejected' ? data.reason : '' } });
    const recipient = [r.requester ?? []].flat()[0];
    if (recipient) {
      await zite.notifications.create({ record: data.decision === 'Approved'
        ? { recipient, title: 'Course request approved', message: `You're enrolled in ${r.title}. Happy learning!`, tone: 'Success' }
        : { recipient, title: 'Course request not approved', message: `Your request for ${r.title} was declined: ${data.reason}`, tone: 'Warning' } });
    }
    return { ok: true };
  });

export const setApplicationStatus = signedInFn({ method: 'POST', description: 'Changes an application status and notifies the applicant' })
  .validator(z.object({ id: z.string(), status: z.enum(['Applied', 'Under Review', 'Shortlisted', 'Rejected']) }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const a = await zite.applications.findOne({ id: data.id });
    if (!a) throw new ZiteError('NOT_FOUND', 'Application not found');
    await zite.applications.update({ id: a.id, record: { status: data.status } });
    const recipient = [a.applicant ?? []].flat()[0];
    if (recipient) await zite.notifications.create({ record: { recipient, title: `Application ${data.status.toLowerCase()}`, message: `${a.title}: status changed to ${data.status}.`, tone: data.status === 'Rejected' ? 'Warning' : 'Info' } });
  });
