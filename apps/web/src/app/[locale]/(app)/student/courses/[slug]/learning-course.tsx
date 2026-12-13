'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useMaterials, useProgress } from '@/hooks/use-learning';

import LearningHeader from './learning-header';
import MaterialReader from './material-reader';
import MaterialsList from './materials-list';
import UpcomingSessions from './upcoming-sessions';

export default function LearningCourse({
  courseId,
  slug,
  title,
  timeZone,
}: {
  courseId: string;
  slug: string;
  title: string;
  timeZone: string;
}) {
  const t = useTranslations('learning');
  const materials = useMaterials(courseId);
  const progress = useProgress(courseId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = materials.data?.find((item) => item.id === selectedId);
  const percent = progress.data?.percent ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <LearningHeader courseId={courseId} slug={slug} title={title} />
      <div className="flex items-center gap-4">
        <Progress value={percent} className="min-w-0 flex-1" />
        <p className="shrink-0 text-sm text-muted-foreground">
          {t('percentComplete', { percent })}
        </p>
      </div>
      <UpcomingSessions courseId={courseId} timeZone={timeZone} />
      <div className="grid items-start gap-4 lg:grid-cols-[16rem_minmax(0,1fr)_15rem]">
        <div className={selected ? 'hidden lg:block' : 'block'}>
          <MaterialsList
            courseId={courseId}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <div className="mt-4 flex justify-end lg:hidden">
            <Button type="button" disabled className="disabled:opacity-100">
              {t('ask')}
            </Button>
          </div>
        </div>
        <div className={selected ? 'block' : 'hidden lg:block'}>
          {selected ? (
            <>
              <Button
                variant="ghost"
                className="mb-2 lg:hidden"
                onClick={() => setSelectedId(null)}
              >
                {t('back')}
              </Button>
              <MaterialReader material={selected} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t('pickMaterial')}</p>
          )}
        </div>
        <aside
          className="hidden min-h-64 rounded-2xl p-4 ring-1 ring-foreground/10 lg:block"
          aria-hidden="true"
        >
          <p className="font-medium">{t('ask')}</p>
        </aside>
      </div>
    </div>
  );
}
