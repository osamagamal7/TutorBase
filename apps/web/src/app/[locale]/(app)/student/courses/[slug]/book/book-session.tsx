'use client';

import { use, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { notFound } from 'next/navigation';

import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCourse, useMe, useMyCourses, useSlots } from '@/hooks';
import { useRouter } from '@/i18n/navigation';
import { ApiRequestError } from '@/lib/api';

import BookingForm from './booking-form';

function bookingWindow() {
  const from = new Date();
  const to = new Date(from.getTime() + 28 * 24 * 60 * 60 * 1000);
  return { from: from.toISOString(), to: to.toISOString() };
}

export default function BookSession({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const t = useTranslations('booking');
  const course = useCourse(slug);
  const me = useMe();
  const mine = useMyCourses(!me.isError && Boolean(me.data));
  const router = useRouter();
  const courseId = course.data?.id ?? '';
  const isEnrolled = Boolean(mine.data?.some((item) => item.id === courseId));
  const [range] = useState(bookingWindow);
  const slots = useSlots(courseId, range);

  useEffect(() => {
    if (!course.data) return;
    if (me.isError || (mine.isSuccess && !isEnrolled)) {
      router.replace(`/courses/${slug}`);
    }
  }, [course.data, me.isError, mine.isSuccess, isEnrolled, router, slug]);

  if (
    course.isError &&
    course.error instanceof ApiRequestError &&
    course.error.code === 'NOT_FOUND'
  ) {
    notFound();
  }

  if (
    course.isPending ||
    me.isPending ||
    (me.data && mine.isPending) ||
    (isEnrolled && slots.isPending)
  ) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!course.data || me.isError || !isEnrolled || !me.data) {
    return null;
  }

  if (slots.isError) {
    return (
      <EmptyState
        title={t('errorTitle')}
        description={t('errorText')}
        actions={<Button onClick={() => slots.refetch()}>{t('retry')}</Button>}
      />
    );
  }

  return (
    <BookingForm
      slug={slug}
      title={course.data.title}
      tutorName={course.data.tutor_name}
      timeZone={me.data.timezone}
      slots={slots.data ?? []}
      courseId={courseId}
      onRefresh={() => {
        void slots.refetch();
      }}
    />
  );
}
