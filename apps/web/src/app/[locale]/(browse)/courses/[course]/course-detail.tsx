'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { notFound } from 'next/navigation';

import { EmptyState } from '@/components/empty-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useMe, useMyCourses } from '@/hooks/use-auth';
import { useCourse } from '@/hooks/use-courses';
import { useEnroll } from '@/hooks/use-learning';
import { Link } from '@/i18n/navigation';
import { ApiRequestError } from '@/lib/api';

import { languages, levelKey, subjectKey } from '../course-labels';

export function CourseDetail({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course } = use(params);
  const courseData = useCourse(course);
  const t = useTranslations('courses');
  const tLanding = useTranslations('landing');
  const me = useMe();
  const mine = useMyCourses(Boolean(me.data));
  const enroll = useEnroll();

  if (
    courseData.isError &&
    courseData.error instanceof ApiRequestError &&
    courseData.error.code === 'NOT_FOUND'
  ) {
    notFound();
  }

  if (courseData.isPending) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6 py-8">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (courseData.isError || !courseData.data) {
    return (
      <EmptyState
        title={t('errorTitle')}
        description={t('errorText')}
        actions={
          <Button onClick={() => courseData.refetch()}>{t('retry')}</Button>
        }
      />
    );
  }

  const detail = courseData.data;
  const subject = tLanding(`subjects.${subjectKey[detail.subject]}`);
  const level = tLanding(`levels.${levelKey[detail.level]}`);
  const language = languages.includes(
    detail.language as (typeof languages)[number],
  )
    ? t(`language.${detail.language as (typeof languages)[number]}`)
    : detail.language;
  const enrolled =
    enroll.isSuccess ||
    Boolean(mine.data?.some((item) => item.id === detail.id));

  return (
    <div className="flex flex-col gap-6 py-8">
      <p className="text-sm text-muted-foreground">
        <Link href="/courses" className="hover:text-foreground">
          {t('title')}
        </Link>
        {' / '}
        {subject}
      </p>

      <div className="flex h-40 items-center justify-center rounded-2xl bg-card ring-1 ring-foreground/10">
        <p className="text-muted-foreground">{subject}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="order-1 flex flex-col gap-4">
          <h1 className="font-heading text-3xl font-semibold">
            {detail.title}
          </h1>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="h-7 px-3">
              {level}
            </Badge>
            <Badge variant="outline" className="h-7 px-3">
              {t('detail.taughtIn', { language })}
            </Badge>
            <Badge variant="outline" className="h-7 px-3">
              {subject}
            </Badge>
          </div>
        </div>

        <aside className="order-2 flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <p className="font-heading text-xl font-semibold">
            {t('detail.free')}
          </p>
          {me.data && enrolled ? (
            <Button
              className="w-full"
              render={<Link href={`/student/courses/${detail.slug}`} />}
            >
              {t('detail.goToCourse')}
            </Button>
          ) : me.data ? (
            <Button
              className="w-full"
              disabled={enroll.isPending}
              onClick={() => enroll.mutate(detail.id)}
            >
              {t('detail.enroll')}
            </Button>
          ) : (
            <Button
              className="w-full"
              render={
                <Link
                  href={`/signup?return=${encodeURIComponent(`/courses/${detail.slug}`)}`}
                />
              }
            >
              {t('detail.enroll')}
            </Button>
          )}
          <div className="border-t border-foreground/10 pt-4">
            <p className="text-sm text-muted-foreground">
              {t('detail.includes')}
            </p>
            <ul className="mt-3 flex flex-col gap-3 text-sm">
              <li className="flex items-center gap-3">
                <span className="size-3.5 shrink-0 rounded-[3px] border border-foreground/40" />
                {t('detail.materials', { count: detail.material_count })}
              </li>
              <li className="flex items-center gap-3">
                <span className="size-3.5 shrink-0 rounded-[3px] border border-foreground/40" />
                {t('detail.markDone')}
              </li>
              <li className="flex items-center gap-3">
                <span className="size-3.5 shrink-0 rounded-[3px] border border-foreground/40" />
                {t('detail.liveSessions', { name: detail.tutor_name })}
              </li>
            </ul>
          </div>
        </aside>

        <section className="order-3 flex flex-col gap-3">
          <h2 className="font-heading text-lg font-medium">
            {t('detail.about')}
          </h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {detail.description}
          </p>
        </section>

        <section className="order-4 flex gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
            {detail.tutor_name.slice(0, 1)}
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-medium">{detail.tutor_name}</h2>
            <p className="text-sm text-muted-foreground">{t('detail.tutor')}</p>
            {detail.tutor_bio ? (
              <p className="pt-2 text-sm leading-relaxed text-muted-foreground">
                {detail.tutor_bio}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
