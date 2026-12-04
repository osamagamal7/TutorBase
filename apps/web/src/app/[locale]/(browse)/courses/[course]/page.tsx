import { Suspense } from 'react';

import { CourseDetail } from './course-detail';

export default function CoursePage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <CourseDetail params={params} />
    </Suspense>
  );
}
