import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Page, Shimmer } from '../../components/motion';
import { Hero } from '../../components/home/Hero';
import { BentoHub, SearchTicker } from '../../components/home/SearchStats';
import { ResourcesVault, SplitExplorer } from '../../components/home/ContentSections';
import { HowItWorks, Newsletter, Testimonials, WhyMatrix } from '../../components/home/StorySections';
import { homeQuery } from '../../lib/queries';

export const Route = createFileRoute('/_site/')({
  head: () => ({ meta: [{ title: 'CareerHub — Build Your Career. Learn New Skills. Discover Opportunities.' }, { name: 'description', content: 'Explore job opportunities, industry-ready courses, internships, and valuable learning resources — all in one place.' }] }),
  loader: ({ context }) => context.queryClient.query(homeQuery),
  pendingComponent: () => <div className="container mx-auto space-y-6 px-4 pt-44"><Shimmer className="h-20 w-2/3" /><Shimmer className="h-6 w-1/2" /><Shimmer className="h-64 w-full" /></div>,
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(homeQuery);
  return (
    <Page>
      <Hero job={data.jobs[0]} course={data.courses[0]} internship={data.internships[0]} />
      <SearchTicker />
      <BentoHub stats={data.stats} jobs={data.jobs} />
      <SplitExplorer courses={data.courses} internships={data.internships} />
      <ResourcesVault items={data.resources} />
      <HowItWorks />
      <WhyMatrix />
      <Testimonials />
      <Newsletter />
    </Page>
  );
}
