'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUnenroll } from '@/hooks/use-learning';
import { Link, useRouter } from '@/i18n/navigation';

export default function LearningHeader({
  courseId,
  slug,
  title,
}: {
  courseId: string;
  slug: string;
  title: string;
}) {
  const t = useTranslations('learning');
  const router = useRouter();
  const unenroll = useUnenroll();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{t('enrolled')}</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {title}
        </h1>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          nativeButton={false}
          render={<Link href={`/student/courses/${slug}/book`} />}
        >
          {t('book')}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="icon" aria-label={t('more')} />
            }
          >
            ···
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setConfirmOpen(true)}>
              {t('unenroll')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('unenrollTitle')}</DialogTitle>
              <DialogDescription>{t('unenrollText')}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                {t('keep')}
              </DialogClose>
              <Button
                variant="destructive"
                disabled={unenroll.isPending}
                onClick={() =>
                  unenroll.mutate(courseId, {
                    onSuccess: () => router.push(`/courses/${slug}`),
                  })
                }
              >
                {t('unenrollConfirm')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
