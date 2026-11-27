import { queryOptions } from '@tanstack/react-query';
import { getCourse, getHomeData, listCourses, listInternships, listJobs, listResources } from './content.functions';
import { getAdminAccess, getAdminOverview } from './admin.functions';

export const homeQuery = queryOptions({ queryKey: ['home'], queryFn: () => getHomeData() });
export const jobsQuery = queryOptions({ queryKey: ['jobs', 'list'], queryFn: () => listJobs() });
export const coursesQuery = queryOptions({ queryKey: ['courses', 'list'], queryFn: () => listCourses() });
export const courseQuery = (id: string) => queryOptions({ queryKey: ['courses', 'detail', id], queryFn: () => getCourse({ data: { id } }) });
export const internshipsQuery = queryOptions({ queryKey: ['internships', 'list'], queryFn: () => listInternships() });
export const resourcesQuery = queryOptions({ queryKey: ['resources', 'list'], queryFn: () => listResources() });
export const adminAccessQuery = queryOptions({ queryKey: ['admins', 'access'], queryFn: () => getAdminAccess() });
export const adminOverviewQuery = queryOptions({ queryKey: ['applications', 'admin-overview'], queryFn: () => getAdminOverview() });
import { adminListContent, listPeople } from './manage.functions';
import { getRequestThread, listCustomRequestsAdmin } from './requests.functions';

export const adminContentQuery = queryOptions({ queryKey: ['content', 'admin'], queryFn: () => adminListContent() });
export const peopleQuery = queryOptions({ queryKey: ['admins', 'people'], queryFn: () => listPeople() });
export const inboxQuery = queryOptions({ queryKey: ['customRequests', 'admin'], queryFn: () => listCustomRequestsAdmin(), refetchInterval: 30_000 });
export const threadQuery = (id: string) => queryOptions({ queryKey: ['customRequests', 'thread', id], queryFn: () => getRequestThread({ data: { id } }) });
