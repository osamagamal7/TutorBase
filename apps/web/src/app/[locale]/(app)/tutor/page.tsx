import { getTranslations } from 'next-intl/server';

import { PageHeader } from '@/components/page-header';

import { NewCourseDialog } from './create-course-draft';
import { TutorCoursesList } from './tutor-courses-list';

export default async function TutorCoursesPage() {
  const t = await getTranslations('tutorCourses');

  return (
    <>
      <PageHeader
        actions={<NewCourseDialog label={t('newCourse')} />}
        title={t('title')}
        description={t('description')}
      />
      <TutorCoursesList />
    </>
  );
}
