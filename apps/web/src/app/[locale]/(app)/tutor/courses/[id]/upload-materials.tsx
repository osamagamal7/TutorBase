'use client';

import { useQueryClient } from '@tanstack/react-query';
import type { Material } from '@tutorbase/shared';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useCreateMaterial,
  useCreateMaterialUploadUrl,
  useDeleteMaterial,
  useMaterials,
  useUpdateMaterial,
} from '@/hooks/use-learning';
import { queryKeys } from '@/lib/api/query-keys';

export default function UploadMaterials() {
  const [dragging, setDragging] = useState(false);
  const MAX_BYTES = 10 * 1024 * 1024;
  const createUploadUrl = useCreateMaterialUploadUrl();
  const createMaterial = useCreateMaterial();
  const updateMaterial = useUpdateMaterial();
  const deleteMaterial = useDeleteMaterial();
  const queryClient = useQueryClient();
  const { id: courseId } = useParams<{ id: string }>();
  const materials = useMaterials(courseId);
  const t = useTranslations('courseEditor');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploads, setUploads] = useState<
    { id: string; name: string; progress: number }[]
  >([]);

  function animateProgress(id: string) {
    return new Promise<void>((resolve) => {
      let progress = 0;
      const timer = window.setInterval(() => {
        progress = Math.min(100, progress + 20);
        setUploads((current) =>
          current.map((upload) =>
            upload.id === id ? { ...upload, progress } : upload,
          ),
        );
        if (progress >= 100) {
          window.clearInterval(timer);
          resolve();
        }
      }, 160);
    });
  }
  function materialType(file: File): 'pdf' | 'markdown' | null {
    const name = file.name.toLowerCase();
    if (name.endsWith('.pdf')) return 'pdf';
    if (name.endsWith('.md') || name.endsWith('.markdown')) return 'markdown';
    return null;
  }

  async function acceptFile(file: File) {
    const type = materialType(file);
    if (!type) {
      console.error('Invalid file type');
      return;
    }
    if (file.size > MAX_BYTES) {
      return;
    }

    const uploadId = crypto.randomUUID();
    setUploads((current) => [
      ...current,
      { id: uploadId, name: file.name, progress: 0 },
    ]);

    try {
      const { storage_key } = await createUploadUrl.mutateAsync({
        courseId,
        input: { filename: file.name, type, size_bytes: file.size },
      });

      await animateProgress(uploadId);

      await createMaterial.mutateAsync({
        courseId,
        input: {
          title: file.name.replace(/\.(pdf|md|markdown)$/i, ''),
          type,
          size_bytes: file.size,
          storage_key,
        },
      });
    } finally {
      setUploads((current) =>
        current.filter((upload) => upload.id !== uploadId),
      );
    }
  }

  const rows = materials.data ?? [];

  function saveRename(id: string) {
    const title = draftTitle.trim();
    const current = rows.find((item) => item.id === id);
    if (!title || title === current?.title) {
      setRenamingId(null);
      return;
    }
    const key = queryKeys.materials.list(courseId);
    const previous = queryClient.getQueryData<Material[]>(key);
    queryClient.setQueryData<Material[]>(key, (items) =>
      items?.map((item) => (item.id === id ? { ...item, title } : item)),
    );
    setRenamingId(null);
    updateMaterial.mutate(
      { id, input: { title } },
      { onError: () => queryClient.setQueryData(key, previous) },
    );
  }

  function removeMaterial(id: string) {
    const key = queryKeys.materials.list(courseId);
    const previous = queryClient.getQueryData<Material[]>(key);
    queryClient.setQueryData<Material[]>(key, (items) =>
      items?.filter((item) => item.id !== id),
    );
    setDeleteId(null);
    deleteMaterial.mutate(id, {
      onError: () => queryClient.setQueryData(key, previous),
    });
  }

  return (
    <div>
      <label
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null))
            return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          for (const file of event.dataTransfer.files) void acceptFile(file);
        }}
        className={`mt-4 flex min-h-32 cursor-pointer items-center justify-center rounded-lg border border-dashed p-6 text-center ${dragging ? 'border-primary bg-muted' : 'border-input'}`}
      >
        {t('materials.drop')}
        <input
          type="file"
          className="sr-only"
          accept=".pdf,.md,.markdown,application/pdf,text/markdown"
          multiple
          onChange={(event) => {
            for (const file of event.target.files ?? []) void acceptFile(file);
            event.target.value = '';
          }}
        />
      </label>
      {uploads.map((upload) => (
        <Progress key={upload.id} value={upload.progress} className="mt-4">
          <ProgressLabel>
            {t('materials.uploading', { name: upload.name })}
          </ProgressLabel>
          <ProgressValue>
            {(_formattedValue, value) =>
              value == null ? null : `${Math.round(value)}%`
            }
          </ProgressValue>
        </Progress>
      ))}
      {materials.isPending ? (
        <p className="mt-4 text-muted-foreground">{t('materials.loading')}</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-muted-foreground">
          {t('materials.emptyTitle')}
        </p>
      ) : (
        <Table className="mt-4">
          <TableHeader>
            <TableRow>
              <TableHead>{t('materials.columns.title')}</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">{t('materials.rename')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((material) => (
              <TableRow key={material.id}>
                <TableCell className="font-medium whitespace-normal">
                  {renamingId === material.id ? (
                    <Input
                      value={draftTitle}
                      aria-label={t('materials.columns.title')}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') saveRename(material.id);
                        if (event.key === 'Escape') setRenamingId(null);
                      }}
                    />
                  ) : (
                    material.title
                  )}
                </TableCell>
                <TableCell className="text-right whitespace-normal">
                  <div className="flex justify-end gap-2">
                    {renamingId === material.id ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={updateMaterial.isPending}
                        onClick={() => saveRename(material.id)}
                      >
                        {updateMaterial.isPending
                          ? t('materials.renaming')
                          : t('save')}
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRenamingId(material.id);
                          setDraftTitle(material.title);
                        }}
                      >
                        {t('materials.rename')}
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteId(material.id)}
                    >
                      {t('materials.delete')}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Dialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('materials.confirmTitle')}</DialogTitle>
            <DialogDescription>{t('materials.confirmText')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteId(null)}
            >
              {t('materials.cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMaterial.isPending || deleteId === null}
              onClick={() => {
                if (deleteId) removeMaterial(deleteId);
              }}
            >
              {deleteMaterial.isPending
                ? t('materials.deleting')
                : t('materials.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
