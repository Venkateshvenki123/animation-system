import type { getCourse, listInternships, listJobs, listResources } from './content.functions';

export type Job = Awaited<ReturnType<typeof listJobs>>[number];
export type Course = NonNullable<Awaited<ReturnType<typeof getCourse>>>;
export type Internship = Awaited<ReturnType<typeof listInternships>>[number];
export type Resource = Awaited<ReturnType<typeof listResources>>[number];
