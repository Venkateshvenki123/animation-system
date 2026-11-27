import { z } from 'zod';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const applyToOpening = publicFn({ method: 'POST', description: 'Saves a visitor application to a job or internship (no account needed)' })
  .validator(z.object({ kind: z.enum(['Job', 'Internship']), id: z.string(), name: z.string().trim().min(2).max(120), email: z.email(), note: z.string().max(2000).optional() }))
  .handler(async ({ data }) => {
    const item = data.kind === 'Job' ? await zite.jobs.findOne({ id: data.id }) : await zite.internships.findOne({ id: data.id });
    if (!item) throw new ZiteError('NOT_FOUND', 'That opening no longer exists');
    const field = data.kind === 'Job' ? 'job' : 'internship';
    const email = data.email.toLowerCase();
    const { records } = await zite.applications.findAll({ filters: { applicantEmail: email, [field]: data.id }, limit: 1 });
    if (records.length) throw new ZiteError('CONFLICT', 'You have already applied to this one');
    await zite.applications.create({
      record: { title: `${item.title} — ${item.company}`, applicantName: data.name, applicantEmail: email, kind: data.kind, [field]: [data.id], status: 'Applied', note: data.note },
    });
    return { ok: true };
  });
