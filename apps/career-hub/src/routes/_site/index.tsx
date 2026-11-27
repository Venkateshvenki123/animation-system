import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Page, Shimmer } from '../../components/motion';
import { Hero } from '../../components/home/Hero';
import { SearchSection, StatsSection } from '../../components/home/SearchStats';
import { CategoriesSection, CoursesCarousel, FeaturedJobs, InternshipsShowcase, ResourcesSection } from '../../components/home/ContentSections';
import { HowItWorks, Newsletter, Testimonials, WhyUs } from '../../components/home/StorySections';
import { homeQuery } from '../../lib/queries';

export const Route = createFileRoute('/_site/')({
  head: () => ({ meta: [{ title: 'CareerHub — Build Your Career. Learn New Skills. Discover Opportunities.' }, { name: 'description', content: 'Explore job opportunities, industry-ready courses, internships, and valuable learning resources — all in one place.' }] }),
  loader: ({ context }) => context.queryClient.query(homeQuery),
  pendingComponent: () => <div className="container mx-auto space-y-6 px-4 pt-40"><Shimmer className="h-16 w-2/3" /><Shimmer className="h-6 w-1/2" /><Shimmer className="h-40 w-full" /></div>,
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(homeQuery);
  return (
    <Page>
      <Hero />
      <SearchSection />
      <StatsSection stats={data.stats} />
      <CategoriesSection />
      <FeaturedJobs jobs={data.jobs} />
      <CoursesCarousel courses={data.courses} />
      <InternshipsShowcase items={data.internships} />
      <ResourcesSection items={data.resources} />
      <HowItWorks />
      <WhyUs />
      <Testimonials />
      <Newsletter />
    </Page>
  );
}
