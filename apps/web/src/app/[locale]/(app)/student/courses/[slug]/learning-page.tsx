'use client';

import { use, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe, useMyCourses } from '@/hooks/use-auth';
import { useCourse } from '@/hooks/use-courses';
import { useRouter } from '@/i18n/navigation';
import { ApiRequestError } from '@/lib/api';
import LearningCourse from './learning-course';

export function LearningPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const t = useTranslations('learning');
  const course = useCourse(slug);
  const me = useMe();
  const mine = useMyCourses(!me.isError && Boolean(me.data));

  const courseId = course.data?.id ?? '';
  const enrolled = Boolean(mine.data?.some((item) => item.id === courseId));

  useEffect(() => {
    if (!course.data) return;
    if (me.isError || (mine.isSuccess && !enrolled)) {
      router.replace(`/courses/${slug}`);
    }
  }, [course.data, me.isError, mine.isSuccess, enrolled, router, slug]);

  if (
    course.isError &&
    course.error instanceof ApiRequestError &&
    course.error.code === 'NOT_FOUND'
  ) {
    notFound();
  }

  if (course.isPending || me.isPending || (me.data && mine.isPending)) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (course.isError || !course.data || !enrolled) {
    if (course.isError) {
      return (
        <EmptyState
          title={t('errorTitle')}
          description={t('errorText')}
          actions={
            <Button onClick={() => course.refetch()}>{t('retry')}</Button>
          }
        />
      );
    }
    return null;
  }

  return (
    <LearningCourse
      courseId={course.data.id}
      slug={slug}
      title={course.data.title}
      timeZone={me.data?.timezone ?? 'UTC'}
    />
  );
}
