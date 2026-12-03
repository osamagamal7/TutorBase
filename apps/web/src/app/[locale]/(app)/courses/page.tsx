import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';

import { CardSkeleton } from '@/components/loading-skeleton';
import { PageHeader } from '@/components/page-header';
import { CourseCatalogue } from './CourseCatalogue';

export default async function CoursesPage() {
  const t = await getTranslations('courses');

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <Suspense
        fallback={
          <div aria-busy="true">
            <span className="sr-only">{t('loading')}</span>
            <CardSkeleton
              count={6}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            />
          </div>
        }
      >
        <CourseCatalogue />
      </Suspense>
    </>
  );
}
