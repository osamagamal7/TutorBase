import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export default async function TutorAvailabilityPage() {
  const t = await getTranslations('tutorAvailability');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <EmptyState title={t('emptyTitle')} description={t('emptyText')} />
    </>
  );
}
