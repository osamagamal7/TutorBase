import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/page-header';
import { TutorAvailability } from './tutor-availability';
import { UpcomingSessions } from './upcoming-sessions';

export default async function TutorAvailabilityPage() {
  const t = await getTranslations('tutorAvailability');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex flex-col gap-4">
        <TutorAvailability />
        <UpcomingSessions />
      </div>
    </>
  );
}
