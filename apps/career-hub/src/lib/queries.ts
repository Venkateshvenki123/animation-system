import { queryOptions } from '@tanstack/react-query';
import { getCourse, getHomeData, listCourses, listInternships, listJobs, listResources } from './content.functions';
import { getMyDashboard, myAppliedIds, myCourseStatus } from './user.functions';
import { getAdminAccess, getAdminOverview, listCourseRequests } from './admin.functions';

export const homeQuery = queryOptions({ queryKey: ['home'], queryFn: () => getHomeData() });
export const jobsQuery = queryOptions({ queryKey: ['jobs', 'list'], queryFn: () => listJobs() });
export const coursesQuery = queryOptions({ queryKey: ['courses', 'list'], queryFn: () => listCourses() });
export const courseQuery = (id: string) => queryOptions({ queryKey: ['courses', 'detail', id], queryFn: () => getCourse({ data: { id } }) });
export const internshipsQuery = queryOptions({ queryKey: ['internships', 'list'], queryFn: () => listInternships() });
export const resourcesQuery = queryOptions({ queryKey: ['resources', 'list'], queryFn: () => listResources() });
export const appliedQuery = queryOptions({ queryKey: ['applications', 'mine-ids'], queryFn: () => myAppliedIds() });
export const courseStatusQuery = (courseId: string) => queryOptions({ queryKey: ['courseRequests', 'mine', courseId], queryFn: () => myCourseStatus({ data: { courseId } }) });
export const dashboardQuery = queryOptions({ queryKey: ['applications', 'dashboard'], queryFn: () => getMyDashboard() });
export const adminAccessQuery = queryOptions({ queryKey: ['admins', 'access'], queryFn: () => getAdminAccess() });
export const adminOverviewQuery = queryOptions({ queryKey: ['applications', 'admin-overview'], queryFn: () => getAdminOverview() });
export const courseRequestsQuery = queryOptions({ queryKey: ['courseRequests', 'admin'], queryFn: () => listCourseRequests() });
