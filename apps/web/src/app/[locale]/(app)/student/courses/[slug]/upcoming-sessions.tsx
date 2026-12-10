'use client';

import { useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCancelBooking, useMyBookings } from '@/hooks/use-schedule';

const JOIN_MS = 15 * 60 * 1000;
const CANCEL_MS = 12 * 60 * 60 * 1000;

function sessionWhen(
  value: string,
  timeZone: string,
  format: ReturnType<typeof useFormatter>,
) {
  const date = new Date(value);
  const day = format.dateTime(date, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone,
  });
  const time = format.dateTime(date, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  });
  const zone = timeZone.split('/').at(-1)?.replaceAll('_', ' ') ?? timeZone;
  return `${day} · ${time} (${zone})`;
}

export default function UpcomingSessions({
  courseId,
  timeZone,
}: {
  courseId: string;
  timeZone: string;
}) {
  const t = useTranslations('learning');
  const format = useFormatter();
  const bookings = useMyBookings('upcoming');
  const cancel = useCancelBooking();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);
  const mine = (bookings.data ?? []).filter(
    (booking) => booking.course_id === courseId,
  );

  return (
    <section className="rounded-2xl p-4 ring-1 ring-foreground/10">
      <h2 className="font-medium">{t('upcoming')}</h2>
      {bookings.isPending ? (
        <Skeleton className="mt-4 h-16 w-full" />
      ) : mine.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t('noSessions')}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {mine.map((booking) => {
            const start = new Date(booking.starts_at).getTime();
            const end = new Date(booking.ends_at).getTime();
            const canJoin = now !== null && now >= start - JOIN_MS && now < end;
            const canCancel = now !== null && start - now >= CANCEL_MS;
            return (
              <li
                key={booking.id}
                className="flex flex-wrap items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-medium">
                    {sessionWhen(booking.starts_at, timeZone, format)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('sessionMeta', { name: booking.tutor_name })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={!canJoin}
                    onClick={() =>
                      window.open(
                        booking.meeting_link,
                        '_blank',
                        'noopener,noreferrer',
                      )
                    }
                  >
                    {t('join')}
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!canCancel || cancel.isPending}
                    onClick={() => cancel.mutate(booking.id)}
                  >
                    {t('cancelSession')}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted-foreground">{t('cancelNote')}</p>
    </section>
  );
}
