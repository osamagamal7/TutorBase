'use client';

import { use, useEffect, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Slot } from '@tutorbase/shared';

import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { useCourse, useMe, useMyCourses, useSlots } from '@/hooks';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiRequestError } from '@/lib/api';
import { civilParts } from '@/lib/api/time';

const STEP = ['date', 'time', 'confirm'] as const;

function bookingWindow() {
  const from = new Date();
  const to = new Date(from.getTime() + 28 * 24 * 60 * 60 * 1000);
  return { from: from.toISOString(), to: to.toISOString() };
}

function dayKey(date: Date, timeZone: string) {
  return civilParts(date, timeZone).date;
}

function sessionMinutes(slot: Slot) {
  return Math.round(
    (new Date(slot.ends_at).getTime() - new Date(slot.starts_at).getTime()) /
      60000,
  );
}

export default function BookSession({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const t = useTranslations('booking');
  const course = useCourse(slug);
  const me = useMe();
  const mine = useMyCourses(!me.isError && Boolean(me.data));
  const router = useRouter();
  const courseId = course.data?.id ?? '';
  const isEnrolled = Boolean(mine.data?.some((item) => item.id === courseId));
  const [range] = useState(bookingWindow);
  const slots = useSlots(courseId, range);

  useEffect(() => {
    if (!course.data) return;
    if (me.isError || (mine.isSuccess && !isEnrolled)) {
      router.replace(`/courses/${slug}`);
    }
  }, [course.data, me.isError, mine.isSuccess, isEnrolled, router, slug]);

  if (
    course.isError &&
    course.error instanceof ApiRequestError &&
    course.error.code === 'NOT_FOUND'
  ) {
    notFound();
  }

  if (
    course.isPending ||
    me.isPending ||
    (me.data && mine.isPending) ||
    (isEnrolled && slots.isPending)
  ) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <span className="sr-only">{t('loading')}</span>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!course.data || me.isError || !isEnrolled || !me.data) {
    return null;
  }

  if (slots.isError) {
    return (
      <EmptyState
        title={t('errorTitle')}
        description={t('errorText')}
        actions={<Button onClick={() => slots.refetch()}>{t('retry')}</Button>}
      />
    );
  }

  return (
    <BookingForm
      slug={slug}
      title={course.data.title}
      tutorName={course.data.tutor_name}
      timeZone={me.data.timezone}
      slots={slots.data ?? []}
    />
  );
}

function BookingForm({
  slug,
  title,
  tutorName,
  timeZone,
  slots,
}: {
  slug: string;
  title: string;
  tutorName: string;
  timeZone: string;
  slots: Slot[];
}) {
  const t = useTranslations('booking');
  const format = useFormatter();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const step = !selectedDate ? 'date' : !selectedSlot ? 'time' : 'confirm';
  const minutes = slots[0] ? sessionMinutes(slots[0]) : 0;
  const zone = timeZone.split('/').at(-1)?.replaceAll('_', ' ') ?? timeZone;
  const daysWithSlots = new Set(
    slots.map((slot) => dayKey(new Date(slot.starts_at), timeZone)),
  );
  const selectedKey = selectedDate ? dayKey(selectedDate, timeZone) : null;
  const daySlots = slots.filter(
    (slot) => dayKey(new Date(slot.starts_at), timeZone) === selectedKey,
  );

  function clock(value: string) {
    return format.dateTime(new Date(value), {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href={`/student/courses/${slug}`}
          className="text-sm text-muted-foreground"
        >
          {t('back', { title })}
        </Link>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {t('title', { name: tutorName })}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t('subtitle', { minutes, timeZone: zone })}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STEP.map((item) => (
          <Button
            key={item}
            type="button"
            variant={step === item ? 'default' : 'outline'}
            aria-current={step === item ? 'step' : undefined}
          >
            {t(`steps.${item}`)}
          </Button>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)_16rem]">
        <section className="w-fit rounded-2xl p-2 ring-1 ring-foreground/10">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => {
              setSelectedDate(date);
              setSelectedSlot(null);
            }}
            disabled={(date) => !daysWithSlots.has(dayKey(date, timeZone))}
          />
        </section>

        {selectedDate ? (
          <section className="rounded-2xl p-4 ring-1 ring-foreground/10">
            <h2 className="font-medium">
              {format.dateTime(selectedDate, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone,
              })}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {daySlots.map((slot) => (
                <Button
                  key={slot.starts_at}
                  type="button"
                  variant={
                    selectedSlot?.starts_at === slot.starts_at
                      ? 'default'
                      : 'outline'
                  }
                  onClick={() => setSelectedSlot(slot)}
                >
                  {clock(slot.starts_at)}
                </Button>
              ))}
            </div>
          </section>
        ) : (
          <div className="hidden lg:block" />
        )}

        {step === 'confirm' && selectedSlot ? (
          <section className="flex flex-col gap-2 rounded-2xl p-4 ring-1 ring-foreground/10">
            <h2 className="font-medium">{t('summary')}</h2>
            <p>{t('tutor', { name: tutorName })}</p>
            <p>{t('course', { title })}</p>
            <p>
              {format.dateTime(new Date(selectedSlot.starts_at), {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone,
              })}
              {' · '}
              {clock(selectedSlot.starts_at)}
              {' – '}
              {clock(selectedSlot.ends_at)}
              {` (${zone})`}
            </p>
            <Button type="button" className="mt-2">
              {t('confirm')}
            </Button>
            <p className="text-sm text-muted-foreground">{t('cancelNote')}</p>
          </section>
        ) : (
          <div className="hidden lg:block" />
        )}
      </div>
    </div>
  );
}
