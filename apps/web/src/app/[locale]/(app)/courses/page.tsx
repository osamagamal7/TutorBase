import { getTranslations } from 'next-intl/server';

import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export default async function CoursesPage() {
  const t = await getTranslations('courses');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <EmptyState title={t('emptyTitle')} description={t('emptyText')} />
    </>
  );
}
