import { Suspense } from 'react';
import BookSession from './book-session';

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <BookSession params={params} />
    </Suspense>
  );
}
