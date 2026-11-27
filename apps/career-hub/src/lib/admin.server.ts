import { ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

export async function isAdminEmail(email: string) {
  const a = await zite.admins.findOne({ filters: { email: email.toLowerCase() } });
  return Boolean(a);
}

export async function requireAdmin(email: string) {
  if (!(await isAdminEmail(email))) throw new ZiteError('FORBIDDEN', 'Admins only');
}
