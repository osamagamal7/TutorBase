import type { CourseListItem } from '@tutorbase/shared';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';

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

const subjectTone: Record<CourseListItem['subject'], string> = {
  Languages: 'bg-chart-1',
  Mathematics: 'bg-chart-2',
  Science: 'bg-chart-3',
  Programming: 'bg-chart-4',
  Music: 'bg-chart-5',
  'Exam preparation': 'bg-primary',
  Other: 'bg-muted-foreground',
};

export async function FeaturedCourses() {
  const t = await getTranslations('landing');
  const { items } = await api.courses({ page: 1, pageSize: 3 });
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="featured-heading" className="flex flex-col gap-8">
      <h2 id="featured-heading" className="font-heading text-2xl font-semibold">
        {t('featured.title')}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((course) => (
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
                  {t(`subjects.${subjectKey[course.subject]}`)}
                  {' · '}
                  {course.tutor_name}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <Badge variant="secondary">
                    {t(`levels.${levelKey[course.level]}`)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t('featured.materials', { count: course.material_count })}
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
