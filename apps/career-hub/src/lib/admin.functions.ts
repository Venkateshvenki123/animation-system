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
    const [counts, byCat, trend, apps, monthly, reqCats] = await Promise.all([
      zite.sql({ query: `SELECT (SELECT COUNT(*) FROM "Jobs") jobs, (SELECT COUNT(*) FROM "Courses") courses, (SELECT COUNT(*) FROM "Internships") internships,
        (SELECT COUNT(*) FROM "Applications") applications, (SELECT COUNT(*) FROM "CourseRequests" WHERE "status"='Pending') pending,
        (SELECT COUNT(*) FROM "NewsletterSubscribers") subscribers, (SELECT COALESCE(SUM("downloads"),0) FROM "Resources") downloads,
        (SELECT COUNT(*) FROM "CustomRequests" WHERE "status"='Pending') "pendingCustom",
        (SELECT COUNT(*) FROM "CustomRequests" WHERE "status"='Approved') approved,
        (SELECT COUNT(*) FROM "CustomRequests" WHERE "status"='Denied') denied` }),
      zite.sql({ query: `SELECT "category" AS name, COUNT(*)::int AS value FROM "Jobs" WHERE "category" IS NOT NULL GROUP BY 1 ORDER BY 2 DESC` }),
      zite.sql({ query: `SELECT to_char(d, 'DD Mon') AS day,
        (SELECT COUNT(*)::int FROM "Applications" a WHERE a."appliedAt"::date = d::date) AS applications,
        (SELECT COUNT(*)::int FROM "CourseRequests" c WHERE c."requestedAt"::date = d::date) AS requests
        FROM generate_series(current_date - 13, current_date, interval '1 day') d ORDER BY d` }),
      zite.sql({ query: `SELECT a."id", a."title", a."kind", a."status", a."appliedAt", COALESCE(a."applicantName", u."name") AS name, COALESCE(a."applicantEmail", u."email") AS email
        FROM "Applications" a LEFT JOIN "ziteUsers" u ON a."applicant" ? u."id"::text ORDER BY a."appliedAt" DESC LIMIT 100` }),
      zite.sql({ query: `SELECT to_char(m, 'Mon') AS month,
        (SELECT COUNT(*)::int FROM "CustomRequests" r WHERE date_trunc('month', r."submittedAt") = m) AS submitted,
        (SELECT COUNT(*)::int FROM "CustomRequests" r WHERE date_trunc('month', r."submittedAt") = m AND r."status" = 'Approved') AS approved
        FROM generate_series(date_trunc('month', current_date) - interval '5 months', date_trunc('month', current_date), interval '1 month') m ORDER BY m` }),
      zite.sql({ query: `SELECT "category" AS name, COUNT(*)::int AS value FROM "CustomRequests" WHERE "category" IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 8` }),
    ]);
    const c = counts.rows[0] ?? {};
    return {
      counts: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Number(v ?? 0)])) as Record<'jobs' | 'courses' | 'internships' | 'applications' | 'pending' | 'subscribers' | 'downloads' | 'pendingCustom' | 'approved' | 'denied', number>,
      monthly: monthly.rows.map(r => ({ month: String(r.month), submitted: Number(r.submitted), approved: Number(r.approved) })),
      requestCategories: reqCats.rows.map(r => ({ name: String(r.name), value: Number(r.value) })),
      byCategory: byCat.rows.map(r => ({ name: String(r.name), value: Number(r.value) })),
      trend: trend.rows.map(r => ({ day: String(r.day), applications: Number(r.applications), requests: Number(r.requests) })),
      applications: apps.rows.map(r => ({ id: String(r.id), title: String(r.title ?? ''), kind: String(r.kind ?? ''), status: String(r.status ?? 'Applied'), appliedAt: String(r.appliedAt ?? ''), name: String(r.name ?? r.email ?? 'Unknown'), email: String(r.email ?? '') })),
    };
  });

