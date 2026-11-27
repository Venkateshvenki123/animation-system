import type { CustomRequestsRecordType, RequestMessagesRecordType } from 'zitejs/db';
import { zite } from 'zitejs/db';

export const reqCode = (n?: number | null) => `#REQ-${1000 + (n ?? 0)}`;

export const toRequest = (r: CustomRequestsRecordType) => ({
  id: r.id,
  code: r.trackingCode || reqCode(r.requestNumber),
  type: r.requestType ?? 'Course',
  title: r.title ?? '',
  name: r.fullName ?? '',
  email: r.email ?? '',
  category: r.category ?? '',
  level: r.skillLevel ?? '',
  mode: r.mode ?? '',
  duration: r.durationPreference ?? '',
  description: r.description ?? '',
  targetDate: r.targetDate ?? '',
  status: r.status ?? 'Pending',
  userReplied: Boolean(r.userReplied),
  submittedAt: r.submittedAt ?? '',
  updatedAt: r.updatedAt ?? '',
});
export type CustomRequest = ReturnType<typeof toRequest>;

export const toMessage = (m: RequestMessagesRecordType) => ({
  id: m.id, body: m.body ?? '', role: m.authorRole ?? 'System', author: m.authorName ?? '', event: m.event ?? 'Comment', at: m.postedAt ?? '',
});

export async function loadThread(requestId: string) {
  const { records } = await zite.requestMessages.findAll({ filters: { request: requestId }, sort: [{ field: 'postedAt', direction: 'asc' }], limit: 200 });
  return records.map(toMessage);
}
