'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import type { CourseListItem } from '@tutorbase/shared';

import { CardSkeleton } from '@/components/loading-skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCourses } from '@/hooks/use-courses';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import type { CourseQuery } from '@/lib/api';

const subjectKey = {
  Languages: 'languages',
  Mathematics: 'mathematics',
  Science: 'science',
  Programming: 'programming',
  Music: 'music',
  'Exam preparation': 'examPreparation',
  Other: 'other',
} as const;

const levelKey = {
  Beginner: 'beginner',
  Intermediate: 'intermediate',
  Advanced: 'advanced',
} as const;

const languages = ['en', 'de'] as const;

const subjectTone: Record<CourseListItem['subject'], string> = {
  Languages: 'bg-chart-1',
  Mathematics: 'bg-chart-2',
  Science: 'bg-chart-3',
  Programming: 'bg-chart-4',
  Music: 'bg-chart-5',
  'Exam preparation': 'bg-primary',
  Other: 'bg-muted-foreground',
};

function pageFromSearch(value: string | null) {
  const page = Number(value ?? '1');
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function CourseCatalogue() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('courses');
  const tLanding = useTranslations('landing');

  const query: CourseQuery = {
    q: searchParams.get('q') || undefined,
    subject: searchParams.get('subject') || undefined,
    level: searchParams.get('level') || undefined,
    language: searchParams.get('language') || undefined,
    page: pageFromSearch(searchParams.get('page')),
  };

  const q = searchParams.get('q') ?? '';
  const [search, setSearch] = useState(q);
  const [urlQ, setUrlQ] = useState(q);
  if (q !== urlQ) {
    setUrlQ(q);
    setSearch(q);
  }

  const courses = useCourses(query);

  const replaceQuery = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [searchParams, pathname, router],
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = search.trim();
      if (trimmed === q) return;
      replaceQuery({ q: trimmed || undefined, page: undefined });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [search, q, replaceQuery]);

  function setFilter(
    key: 'subject' | 'level' | 'language',
    value: string | null,
  ) {
    replaceQuery({
      [key]: !value || value === 'all' ? undefined : value,
      page: undefined,
    });
  }

  function clearFilters() {
    replaceQuery({
      q: undefined,
      subject: undefined,
      level: undefined,
      language: undefined,
      page: undefined,
    });
  }

  const data = courses.data;
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0;

  return (
    <div className="flex flex-col gap-6">
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t('searchPlaceholder')}
        aria-label={t('searchPlaceholder')}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Select
          value={query.subject ?? 'all'}
          onValueChange={(value) => setFilter('subject', value)}
        >
          <SelectTrigger
            aria-label={t('filters.subject')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? tLanding(
                      `subjects.${subjectKey[value as keyof typeof subjectKey]}`,
                    )
                  : t('allSubjects')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allSubjects')}</SelectItem>
            {Object.entries(subjectKey).map(([subject, key]) => (
              <SelectItem key={subject} value={subject}>
                {tLanding(`subjects.${key}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={query.level ?? 'all'}
          onValueChange={(value) => setFilter('level', value)}
        >
          <SelectTrigger
            aria-label={t('filters.level')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? tLanding(
                      `levels.${levelKey[value as keyof typeof levelKey]}`,
                    )
                  : t('allLevels')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allLevels')}</SelectItem>
            {Object.entries(levelKey).map(([level, key]) => (
              <SelectItem key={level} value={level}>
                {tLanding(`levels.${key}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={query.language ?? 'all'}
          onValueChange={(value) => setFilter('language', value)}
        >
          <SelectTrigger
            aria-label={t('filters.language')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? t(`language.${value as (typeof languages)[number]}`)
                  : t('allLanguages')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allLanguages')}</SelectItem>
            {languages.map((language) => (
              <SelectItem key={language} value={language}>
                {t(`language.${language}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {courses.isPending ? (
        <div aria-busy="true">
          <span className="sr-only">{t('loading')}</span>
          <CardSkeleton
            count={6}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          />
        </div>
      ) : null}

      {courses.isError ? (
        <EmptyState
          title={t('errorTitle')}
          description={t('errorText')}
          actions={
            <Button onClick={() => courses.refetch()}>{t('retry')}</Button>
          }
        />
      ) : null}

      {data && !courses.isError ? (
        <>
          <p>{t('resultCount', { count: data.total })}</p>
          {data.total === 0 ? (
            <EmptyState
              title={t('noResultsTitle')}
              description={t('noResultsText')}
              actions={
                <Button variant="outline" onClick={clearFilters}>
                  {t('clearFilters')}
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((course) => (
                <li key={course.id}>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 hover:ring-foreground/25"
                  >
                    <div className={`h-28 ${subjectTone[course.subject]}`} />
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <h3 className="font-heading text-base font-medium">
                        {course.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {tLanding(`subjects.${subjectKey[course.subject]}`)}
                        {' · '}
                        {course.tutor_name}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <Badge variant="secondary">
                          {tLanding(`levels.${levelKey[course.level]}`)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {tLanding('featured.materials', {
                            count: course.material_count,
                          })}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {pageCount > 1 ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                disabled={data.page <= 1}
                onClick={() =>
                  replaceQuery({
                    page:
                      data.page - 1 <= 1 ? undefined : String(data.page - 1),
                  })
                }
              >
                {t('previous')}
              </Button>
              <span>{t('page', { page: data.page, pageCount })}</span>
              <Button
                variant="outline"
                disabled={data.page >= pageCount}
                onClick={() => replaceQuery({ page: String(data.page + 1) })}
              >
                {t('next')}
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
