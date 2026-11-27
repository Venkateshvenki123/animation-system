import type { getCourse, listInternships, listJobs, listResources } from './content.functions';

export type Job = Awaited<ReturnType<typeof listJobs>>[number];
export type Course = NonNullable<Awaited<ReturnType<typeof getCourse>>>;
export type Internship = Awaited<ReturnType<typeof listInternships>>[number];
export type Resource = Awaited<ReturnType<typeof listResources>>[number];
import type { adminListContent } from './manage.functions';
type AdminContent = Awaited<ReturnType<typeof adminListContent>>;
export type AdminJob = AdminContent['jobs'][number];
export type AdminCourse = AdminContent['courses'][number];
export type AdminInternship = AdminContent['internships'][number];
export type AdminResource = AdminContent['resources'][number];
import type { listCustomRequestsAdmin } from './requests.functions';
export type CustomRequest = Awaited<ReturnType<typeof listCustomRequestsAdmin>>[number];
