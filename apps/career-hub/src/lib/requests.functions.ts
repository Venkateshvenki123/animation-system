import { z } from 'zod';
import { publicFn, signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireAdmin } from './admin.server';
import { loadThread, toRequest } from './requests.server';

const fields = z.object({
  type: z.enum(['Course', 'Internship']),
  title: z.string().trim().min(3).max(200),
  category: z.string().min(1).max(80),
  level: z.string().min(1).max(40),
  mode: z.string().min(1).max(40),
  duration: z.string().max(80).optional(),
  description: z.string().trim().min(20).max(5000),
  targetDate: z.string().max(30).optional(),
});
const toRecord = (d: z.infer<typeof fields>) => ({
  requestType: d.type, title: d.title, category: d.category, skillLevel: d.level, mode: d.mode,
  durationPreference: d.duration ?? '', description: d.description, targetDate: d.targetDate || null,
});
const lookup = z.object({ code: z.string().trim().min(4).max(20), email: z.email() });

async function findByCode(code: string, email: string) {
  const c = code.toUpperCase().replace(/^#/, '');
  const r = await zite.customRequests.findOne({ filters: { trackingCode: c.startsWith('REQ-') ? c : `REQ-${c}` } });
  if (!r || (r.email ?? '').toLowerCase() !== email.toLowerCase()) throw new ZiteError('NOT_FOUND', 'No request matches that tracking code and email');
  return r;
}

export const submitCustomRequest = publicFn({ method: 'POST', description: 'Saves a course or internship request from the public site and returns its tracking code' })
  .validator(fields.extend({ name: z.string().trim().min(2).max(120), email: z.email() }))
  .handler(async ({ data }) => {
    let code = '';
    for (let i = 0; i < 5 && !code; i++) {
      const c = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
      if (!(await zite.customRequests.findOne({ filters: { trackingCode: c } }))) code = c;
    }
    if (!code) code = `REQ-${Date.now().toString().slice(-6)}`;
    const rec = await zite.customRequests.create({ record: { ...toRecord(data), trackingCode: code, fullName: data.name, email: data.email.toLowerCase(), status: 'Pending', userReplied: false } });
    await zite.requestMessages.create({ record: { request: [rec.id], authorRole: 'User', authorName: data.name, event: 'Submitted', body: `Requested ${data.type.toLowerCase()}: ${data.title}` } });
    return { code };
  });

export const trackRequest = publicFn({ method: 'POST', description: 'Looks up a request and its conversation by tracking code and email' })
  .validator(lookup)
  .handler(async ({ data }) => {
    const r = await findByCode(data.code, data.email);
    const thread = await loadThread(r.id);
    return { request: toRequest(r), thread };
  });

export const replyToRequest = publicFn({ method: 'POST', description: 'Lets the requester reply to an admin, and optionally edit and resubmit, using tracking code and email' })
  .validator(lookup.extend({ body: z.string().trim().min(2).max(5000), edits: fields.optional() }))
  .handler(async ({ data }) => {
    const r = await findByCode(data.code, data.email);
    if (r.status === 'Approved' || r.status === 'Denied') throw new ZiteError('BAD_REQUEST', 'This request is already closed');
    await zite.customRequests.update({ id: r.id, record: { ...(data.edits ? toRecord(data.edits) : {}), status: 'Pending', userReplied: true } });
    const name = r.fullName || 'Requester';
    await zite.requestMessages.bulkCreate({ records: [
      ...(data.edits ? [{ request: [r.id], authorRole: 'User', authorName: name, event: 'Edited', body: 'Updated the request details and resubmitted.' }] : []),
      { request: [r.id], authorRole: 'User', authorName: name, event: 'Reply', body: data.body },
    ] });
  });

export const listCustomRequestsAdmin = signedInFn({ method: 'GET', description: 'Every course and internship request, for the admin inbox' })
  .handler(async ({ context }) => {
    await requireAdmin(context.user.email);
    const { records } = await zite.customRequests.findAll({ sort: [{ field: 'submittedAt', direction: 'desc' }], limit: 1000 });
    return records.map(toRequest);
  });

export const getRequestThread = signedInFn({ method: 'GET', description: 'The conversation on one request, for admins' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    return loadThread(data.id);
  });

export const actOnRequest = signedInFn({ method: 'POST', description: 'Admin approves, denies, asks for clarification or comments on a request' })
  .validator(z.object({ id: z.string(), action: z.enum(['approve', 'clarify', 'deny', 'comment']), note: z.string().trim().max(5000).optional() }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.user.email);
    const r = await zite.customRequests.findOne({ id: data.id });
    if (!r) throw new ZiteError('NOT_FOUND', 'Request not found');
    if (data.action !== 'approve' && !data.note) throw new ZiteError('BAD_REQUEST', 'Please write a message');
    const status = { approve: 'Approved', clarify: 'Clarification Needed', deny: 'Denied', comment: r.status ?? 'Pending' }[data.action];
    const event = { approve: 'Approved', clarify: 'Clarification', deny: 'Denied', comment: 'Comment' }[data.action];
    await zite.customRequests.update({ id: r.id, record: { status, userReplied: false } });
    await zite.requestMessages.create({ record: { request: [r.id], authorRole: 'Admin', authorName: 'CareerHub team', event, body: data.note || 'Your request has been approved.' } });
    return { status };
  });
