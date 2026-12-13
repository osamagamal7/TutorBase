'use client';

import type { Progress as ProgressType } from '@tutorbase/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Checkbox } from '@/components/ui/checkbox';
import {
  useCompleteMaterial,
  useMaterials,
  useProgress,
  useUncompleteMaterial,
} from '@/hooks/use-learning';
import type { LearningMaterial } from '@/lib/api/client';
import { queryKeys } from '@/lib/api/query-keys';
import { cn } from '@/lib/utils';

function percentFor(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export function useMaterialToggle(courseId: string) {
  const queryClient = useQueryClient();
  const materials = useMaterials(courseId);
  const progress = useProgress(courseId);
  const complete = useCompleteMaterial();
  const uncomplete = useUncompleteMaterial();
  const materialsKey = queryKeys.materials.list(courseId);
  const progressKey = queryKeys.progress.course(courseId);

  function toggle(material: LearningMaterial, next: boolean) {
    const previousMaterials =
      queryClient.getQueryData<LearningMaterial[]>(materialsKey);
    const previousProgress =
      queryClient.getQueryData<ProgressType>(progressKey);

    queryClient.setQueryData<LearningMaterial[]>(materialsKey, (current) =>
      current?.map((item) =>
        item.id === material.id ? { ...item, completed: next } : item,
      ),
    );
    queryClient.setQueryData<ProgressType>(progressKey, (current) => {
      if (!current) return current;
      const materialsDone = Math.max(
        0,
        Math.min(
          current.materials_total,
          current.materials_done + (next ? 1 : -1),
        ),
      );
      return {
        ...current,
        materials_done: materialsDone,
        percent: percentFor(materialsDone, current.materials_total),
      };
    });

    const mutation = next ? complete : uncomplete;
    mutation.mutate(material.id, {
      onError: () => {
        queryClient.setQueryData(materialsKey, previousMaterials);
        queryClient.setQueryData(progressKey, previousProgress);
      },
    });
  }

  return { materials, progress, toggle };
}

export default function MaterialsList({
  courseId,
  selectedId,
  onSelect,
}: {
  courseId: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations('learning');
  const { materials, toggle } = useMaterialToggle(courseId);

  return (
    <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {t('materials')}
      </h2>
      <ul className="mt-3 flex flex-col gap-1">
        {materials.data?.map((material, index) => {
          const selected = material.id === selectedId;
          return (
            <li key={material.id}>
              <div
                className={cn(
                  'flex items-center gap-2 rounded-xl px-2 py-2',
                  selected && 'bg-muted',
                )}
              >
                <Checkbox
                  checked={material.completed === true}
                  onCheckedChange={(checked) =>
                    toggle(material, checked === true)
                  }
                  aria-label={t('markDone', { title: material.title })}
                />
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left text-sm"
                  onClick={() => onSelect(material.id)}
                >
                  {index + 1}. {material.title}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
