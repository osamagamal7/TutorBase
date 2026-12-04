'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

type CoursePaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function CoursePagination({
  page,
  pageCount,
  onPageChange,
}: CoursePaginationProps) {
  const t = useTranslations('courses');

  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {t('previous')}
      </Button>
      <span>{t('page', { page, pageCount })}</span>
      <Button
        variant="outline"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        {t('next')}
      </Button>
    </div>
  );
}
