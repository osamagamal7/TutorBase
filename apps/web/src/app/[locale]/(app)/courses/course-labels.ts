import type { CourseListItem } from '@tutorbase/shared';

export const subjectKey = {
  Languages: 'languages',
  Mathematics: 'mathematics',
  Science: 'science',
  Programming: 'programming',
  Music: 'music',
  'Exam preparation': 'examPreparation',
  Other: 'other',
} as const;

export const levelKey = {
  Beginner: 'beginner',
  Intermediate: 'intermediate',
  Advanced: 'advanced',
} as const;

export const languages = ['en', 'de'] as const;

export const subjectTone: Record<CourseListItem['subject'], string> = {
  Languages: 'bg-chart-1',
  Mathematics: 'bg-chart-2',
  Science: 'bg-chart-3',
  Programming: 'bg-chart-4',
  Music: 'bg-chart-5',
  'Exam preparation': 'bg-primary',
  Other: 'bg-muted-foreground',
};
