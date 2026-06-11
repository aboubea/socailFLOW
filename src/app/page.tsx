import PageHeader from '@/components/layout/PageHeader';
import KpiCards from '@/components/dashboard/KpiCards';
import EditorialCalendar from '@/components/dashboard/EditorialCalendar';
import UpcomingPosts from '@/components/dashboard/UpcomingPosts';
import PostCreator from '@/components/post/PostCreator';

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title={
          <>
            Bonjour Thomas <span className="align-middle">👋</span>
          </>
        }
        subtitle="Voici ce qui se passe sur vos réseaux aujourd'hui."
      />
      <div className="space-y-5 px-8 pb-10 pt-4">
        <KpiCards />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
          <EditorialCalendar />
          <UpcomingPosts />
        </div>
        <PostCreator />
      </div>
    </>
  );
}
