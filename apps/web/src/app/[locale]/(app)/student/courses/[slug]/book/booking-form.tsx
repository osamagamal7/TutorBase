'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import type { Slot } from '@tutorbase/shared';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useCreateBooking } from '@/hooks';
import { Link } from '@/i18n/navigation';
import { ApiRequestError, type BookingView } from '@/lib/api';
import { civilParts } from '@/lib/api/time';

const STEP = ['date', 'time', 'confirm'] as const;

function dayKey(date: Date, timeZone: string) {
  return civilParts(date, timeZone).date;
}

function sessionMinutes(slot: Slot) {
  return Math.round(
    (new Date(slot.ends_at).getTime() - new Date(slot.starts_at).getTime()) /
      60000,
  );
}

function icsStamp(value: string) {
  return new Date(value)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

function downloadIcs(booking: BookingView) {
  const summary = `${booking.course_title} with ${booking.tutor_name}`
    .replaceAll('\\', '\\\\')
    .replaceAll('\n', '\\n')
    .replaceAll(',', '\\,')
    .replaceAll(';', '\\;');
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tutorbase//EN',
    'BEGIN:VEVENT',
    `DTSTART:${icsStamp(booking.starts_at)}`,
    `DTEND:${icsStamp(booking.ends_at)}`,
    `SUMMARY:${summary}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'session.ics';
  link.click();
  URL.revokeObjectURL(url);
}

export default function BookingForm({
  slug,
  title,
  tutorName,
  timeZone,
  slots,
  courseId,
  onRefresh,
}: {
  slug: string;
  title: string;
  tutorName: string;
  timeZone: string;
  slots: Slot[];
  courseId: string;
  onRefresh: () => void;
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
  const createBooking = useCreateBooking();
  const slotTaken =
    createBooking.error instanceof ApiRequestError &&
    createBooking.error.code === 'SLOT_TAKEN';
  const booked = createBooking.isSuccess ? createBooking.data : null;

  async function handleSubmit() {
    if (!selectedSlot) return;
    try {
      await createBooking.mutateAsync({
        course_id: courseId,
        starts_at: selectedSlot.starts_at,
      });
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'SLOT_TAKEN') {
        setSelectedSlot(null);
        onRefresh();
      }
    }
  }

  function clock(value: string) {
    return format.dateTime(new Date(value), {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    });
  }

  function whenLine(starts: string, ends: string) {
    return `${format.dateTime(new Date(starts), {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone,
    })} · ${clock(starts)} – ${clock(ends)} (${zone})`;
  }

  if (booked) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            {t('successTitle')}
          </h1>
          <p>{whenLine(booked.starts_at, booked.ends_at)}</p>
          <p>{t('tutor', { name: booked.tutor_name })}</p>
          <p>{t('course', { title: booked.course_title })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => downloadIcs(booked)}>
            {t('addToCalendar')}
          </Button>
          <Button
            variant="outline"
            render={<Link href={`/student/courses/${slug}`} />}
          >
            {t('backToCourse')}
          </Button>
        </div>
      </div>
    );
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
              createBooking.reset();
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
            {slotTaken ? (
              <p className="mt-4 text-sm text-destructive" role="alert">
                {t('slotTaken')}
              </p>
            ) : null}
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
                  onClick={() => {
                    createBooking.reset();
                    setSelectedSlot(slot);
                  }}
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
            <p>{whenLine(selectedSlot.starts_at, selectedSlot.ends_at)}</p>
            {createBooking.isError && !slotTaken ? (
              <p className="text-sm text-destructive" role="alert">
                {t('confirmFailed')}
              </p>
            ) : null}
            <Button
              disabled={createBooking.isPending}
              type="button"
              className="mt-2"
              onClick={() => {
                void handleSubmit();
              }}
            >
              {createBooking.isPending ? t('confirming') : t('confirm')}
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
