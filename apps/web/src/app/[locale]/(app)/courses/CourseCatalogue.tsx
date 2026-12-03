'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { CardSkeleton } from '@/components/loading-skeleton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/empty-state';
import { useCourses } from '@/hooks/use-courses';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { CourseQuery } from '@/lib/api';

import { CourseCard } from './course-card';
import { CourseFilters, type CourseFilterKey } from './course-filters';
import { CoursePagination } from './course-pagination';

function pageFromSearch(value: string | null) {
  const page = Number(value ?? '1');
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function CourseCatalogue() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('courses');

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

  function setFilter(key: CourseFilterKey, value: string | null) {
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

  function goToPage(page: number) {
    replaceQuery({ page: page <= 1 ? undefined : String(page) });
  }

  const data = courses.data;
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0;

  return (
    <div className="flex flex-col gap-6">
      <CourseFilters
        search={search}
        subject={query.subject}
        level={query.level}
        language={query.language}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
      />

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
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
          )}

          <CoursePagination
            page={data.page}
            pageCount={pageCount}
            onPageChange={goToPage}
          />
        </>
      ) : null}
    </div>
  );
}
