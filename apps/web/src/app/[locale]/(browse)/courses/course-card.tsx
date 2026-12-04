'use client';

import { useTranslations } from 'next-intl';
import type { CourseListItem } from '@tutorbase/shared';

import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';

import { levelKey, subjectKey, subjectTone } from './course-labels';

export function CourseCard({ course }: { course: CourseListItem }) {
  const tLanding = useTranslations('landing');

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 hover:ring-foreground/25"
    >
      <div className={`h-28 ${subjectTone[course.subject]}`} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-heading text-base font-medium">{course.title}</h3>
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
  );
}
