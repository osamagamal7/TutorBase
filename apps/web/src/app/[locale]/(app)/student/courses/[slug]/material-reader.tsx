'use client';

import { useTranslations } from 'next-intl';
import ReactMarkdown from 'react-markdown';

import { Button } from '@/components/ui/button';
import { useAppFormatter } from '@/hooks/use-app-formatter';
import { useMaterialDownloadUrl } from '@/hooks/use-learning';
import type { LearningMaterial } from '@/lib/api/client';
import { markdownBodies } from '@/lib/api/fixtures';

import { useMaterialToggle } from './materials-list';

export default function MaterialReader({
  material,
}: {
  material: LearningMaterial;
}) {
  const t = useTranslations('learning');
  const format = useAppFormatter();
  const download = useMaterialDownloadUrl();
  const { toggle } = useMaterialToggle(material.course_id);
  const done = material.completed === true;

  return (
    <div className="flex flex-col gap-4">
      {material.type === 'markdown' ? (
        <article className="max-w-none text-sm leading-relaxed">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h2 className="font-heading text-2xl font-semibold">
                  {children}
                </h2>
              ),
              h2: ({ children }) => (
                <h3 className="mt-4 font-heading text-lg font-semibold">
                  {children}
                </h3>
              ),
              p: ({ children }) => <p className="mt-3">{children}</p>,
              ul: ({ children }) => (
                <ul className="mt-3 list-disc space-y-1 pl-5">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="mt-3 list-decimal space-y-1 pl-5">{children}</ol>
              ),
            }}
          >
            {markdownBodies[material.storage_key] ?? `# ${material.title}`}
          </ReactMarkdown>
        </article>
      ) : (
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-2xl font-semibold">
            {material.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {format.number(Math.max(1, Math.round(material.size_bytes / 1024)))}{' '}
            KB
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {material.type === 'pdf' ? (
          <Button
            disabled={download.isPending}
            onClick={() =>
              download.mutate(material.id, {
                onSuccess: ({ download_url }) => {
                  window.open(download_url, '_blank', 'noopener,noreferrer');
                },
              })
            }
          >
            {t('openPdf')}
          </Button>
        ) : null}
        <Button
          variant={done ? 'outline' : 'default'}
          onClick={() => toggle(material, !done)}
        >
          {done ? t('markedDone') : t('markDoneButton')}
        </Button>
      </div>
    </div>
  );
}
