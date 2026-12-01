import { ProgressSchema } from '@tutorbase/shared';

import { db, findEnrollment } from './db';
import { apiError } from './errors';

export function courseProgress(courseId: string, studentId: string) {
  const enrollment = findEnrollment(courseId, studentId);
  if (!enrollment) throw apiError('NOT_ENROLLED', 'You are not enrolled');
  const materials = db.materials.filter(
    (material) => material.course_id === courseId,
  );
  const materialIds = new Set(materials.map((material) => material.id));
  const materialsDone = db.completions.filter(
    (completion) =>
      completion.enrollment_id === enrollment.id &&
      materialIds.has(completion.material_id),
  ).length;
  const total = materials.length;
  return ProgressSchema.parse({
    materials_done: materialsDone,
    materials_total: total,
    percent: total === 0 ? 0 : Math.round((materialsDone / total) * 100),
  });
}
