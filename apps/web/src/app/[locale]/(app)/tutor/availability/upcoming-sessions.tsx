'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';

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
import { Skeleton } from '@/components/ui/skeleton';
import { useMe } from '@/hooks';
import { useCancelBooking, useMyBookings } from '@/hooks/use-schedule';

function sessionWhen(
  value: string,
  timeZone: string,
  format: ReturnType<typeof useFormatter>,
) {
  const date = new Date(value);
  const weekday = format.dateTime(date, { weekday: 'short', timeZone });
  const day = format.dateTime(date, { day: 'numeric', timeZone });
  const month = format.dateTime(date, { month: 'short', timeZone });
  const time = format.dateTime(date, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  });
  return `${weekday} ${day} ${month} · ${time}`;
}

export function UpcomingSessions() {
  const t = useTranslations('tutorAvailability');
  const format = useFormatter();
  const me = useMe();
  const bookings = useMyBookings('upcoming');
  const cancel = useCancelBooking();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const timeZone = me.data?.timezone ?? 'UTC';
  const sessions = bookings.data ?? [];
  const confirming = sessions.find((booking) => booking.id === confirmId);

  return (
    <section className="rounded-2xl p-4 ring-1 ring-foreground/10">
      <h2 className="font-medium">{t('sessions.title')}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t('sessions.note')}</p>
      {bookings.isPending ? (
        <div aria-busy="true" className="mt-3 flex flex-col gap-3">
          <span className="sr-only">{t('sessions.loading')}</span>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : bookings.isError ? (
        <div className="mt-4 flex flex-col items-start gap-3">
          <div>
            <p className="font-medium">{t('sessions.errorTitle')}</p>
            <p className="text-sm text-muted-foreground">
              {t('sessions.errorText')}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => bookings.refetch()}
          >
            {t('sessions.retry')}
          </Button>
        </div>
      ) : sessions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {t('sessions.empty')}
        </p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {sessions.map((booking) => {
            const when = sessionWhen(booking.starts_at, timeZone, format);
            return (
              <li
                key={booking.id}
                className="flex items-center justify-between gap-3 border-b border-foreground/10 py-3 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="font-medium">{when}</p>
                  <p className="text-sm text-muted-foreground">
                    {t('sessions.meta', {
                      student: booking.student_name,
                      course: booking.course_title,
                    })}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => {
                    setFailedId(null);
                    setConfirmId(booking.id);
                  }}
                >
                  {t('sessions.cancel')}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      <Dialog
        open={confirming != null}
        onOpenChange={(open) => {
          if (!open && !cancel.isPending) setConfirmId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('sessions.confirmTitle')}</DialogTitle>
            <DialogDescription>
              {confirming
                ? t('sessions.confirmText', {
                    when: sessionWhen(confirming.starts_at, timeZone, format),
                    student: confirming.student_name,
                  })
                : null}
            </DialogDescription>
          </DialogHeader>
          {confirming && failedId === confirming.id ? (
            <p className="text-sm text-destructive" role="alert">
              {t('sessions.cancelError')}
            </p>
          ) : null}
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={cancel.isPending}
                />
              }
            >
              {t('sessions.keep')}
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={cancel.isPending || !confirming}
              onClick={() => {
                if (!confirming) return;
                setFailedId(null);
                cancel.mutate(confirming.id, {
                  onError: () => setFailedId(confirming.id),
                });
              }}
            >
              {cancel.isPending
                ? t('sessions.cancelling')
                : t('sessions.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
