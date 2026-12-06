import { Suspense } from 'react';

import UpdateCourse from './update-course';

export default function CourseEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <UpdateCourse params={params} />
    </Suspense>
  );
}
