'use client';

import { useTranslations } from 'next-intl';

import { EmptyState } from '@/components/empty-state';
import { TableSkeleton } from '@/components/loading-skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useMyCourses } from '@/hooks/use-auth';
import { Link } from '@/i18n/navigation';

import { NewCourseDialog } from './create-course-draft';

export function TutorCoursesList() {
  const t = useTranslations('tutorCourses');
  const courses = useMyCourses();

  if (courses.isPending) {
    return (
      <div aria-busy="true">
        <span className="sr-only">{t('loading')}</span>
        <TableSkeleton />
      </div>
    );
  }

  if (courses.isError) {
    return (
      <EmptyState
        title={t('errorTitle')}
        description={t('errorText')}
        actions={
          <Button onClick={() => courses.refetch()}>{t('retry')}</Button>
        }
      />
    );
  }

  const items = courses.data ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        title={t('emptyTitle')}
        description={t('emptyText')}
        actions={<NewCourseDialog label={t('createFirst')} />}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('columns.title')}</TableHead>
          <TableHead>{t('columns.status')}</TableHead>
          <TableHead className="hidden md:table-cell">
            {t('columns.students')}
          </TableHead>
          <TableHead className="hidden md:table-cell">
            {t('columns.materials')}
          </TableHead>
          <TableHead className="w-44 text-right">
            <span className="sr-only">{t('edit')}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((course) => (
          <TableRow key={course.id}>
            <TableCell className="font-medium whitespace-normal">
              {course.title}
              <span className="mt-1 block text-sm font-normal text-muted-foreground md:hidden">
                {t('studentsCount', { count: course.student_count })}
                {' · '}
                {t('materialsCount', { count: course.material_count })}
              </span>
            </TableCell>
            <TableCell>
              <Badge
                variant={
                  course.status === 'published' ? 'default' : 'secondary'
                }
              >
                {t(`status.${course.status}`)}
              </Badge>
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {course.student_count}
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {course.material_count}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button
                  nativeButton={false}
                  size="sm"
                  variant="outline"
                  render={<Link href={`/tutor/courses/${course.id}`} />}
                >
                  {t('edit')}
                </Button>
                <Button
                  nativeButton={false}
                  size="sm"
                  variant="ghost"
                  className="hidden md:inline-flex"
                  render={<Link href={`/courses/${course.slug}`} />}
                >
                  {t('viewPublic')}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
