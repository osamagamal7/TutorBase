'use client';

import { useTranslations } from 'next-intl';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useAppFormatter, useCourseStudents } from '@/hooks';
import { CourseStudent, MyCourse } from '@/lib/api/client';

export function CourseStudentsList({ course }: { course: MyCourse }) {
  const t = useTranslations('courseEditor');
  const format = useAppFormatter();
  const students = useCourseStudents(course.id);
  if (students.isLoading) {
    return <div>Loading...</div>;
  }
  if (students.isError) {
    return <div>Error: {students.error.message}</div>;
  }

  const studentsData = students.data;
  if (!studentsData || studentsData.length === 0) {
    return <div>No students found</div>;
  }

  return (
    <ul className="mt-4 overflow-hidden rounded-xl border">
      {studentsData.map((student: CourseStudent) => {
        const when = student.last_activity_at
          ? format.relative(student.last_activity_at)
          : null;
        return (
          <li
            key={student.student_id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-3 py-2 first:border-t-0"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Avatar size="sm">
                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate text-sm font-semibold">{student.name}</p>
                <div className="flex w-40 items-center gap-1.5">
                  <Progress
                    value={student.progress.percent}
                    className="min-w-0 flex-1 [&_[data-slot=progress-track]]:h-1.5"
                  />
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {t('students.progress', {
                      percent: student.progress.percent,
                    })}
                  </span>
                </div>
              </div>
            </div>
            <p className="shrink-0 text-xs text-muted-foreground">
              <span suppressHydrationWarning>
                {when
                  ? t('students.lastActive', { when })
                  : t('students.neverActive')}
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
