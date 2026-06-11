import PageHeader from '@/components/layout/PageHeader';
import EditorialCalendar from '@/components/dashboard/EditorialCalendar';

export default function CalendrierPage() {
  return (
    <>
      <PageHeader
        title="Calendrier"
        subtitle="Planifiez et réorganisez vos publications par glisser-déposer."
      />
      <div className="px-8 pb-10 pt-4">
        <EditorialCalendar compact={false} />
      </div>
    </>
  );
}
