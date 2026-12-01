import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export default async function TutorCoursesPage() {
  const t = await getTranslations('tutorCourses');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <EmptyState title={t('emptyTitle')} description={t('emptyText')} />
    </>
  );
}
