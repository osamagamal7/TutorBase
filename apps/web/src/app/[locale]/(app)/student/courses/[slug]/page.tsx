import { Suspense } from 'react';

import { LearningPage } from './learning-page';

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LearningPage params={params} />
    </Suspense>
  );
}
