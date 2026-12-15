'use client';

import { Copy01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { type availabilityFormInput } from '@tutorbase/shared';
import {
  useFieldArray,
  useFormState,
  useWatch,
  type Control,
} from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const DAYS = [
  { weekday: 1, key: 'mon' },
  { weekday: 2, key: 'tue' },
  { weekday: 3, key: 'wed' },
  { weekday: 4, key: 'thu' },
  { weekday: 5, key: 'fri' },
  { weekday: 6, key: 'sat' },
  { weekday: 0, key: 'sun' },
] as const;

const QUARTER_HOURS = Array.from({ length: 24 * 4 }, (_, step) => {
  const hour = String(Math.floor(step / 4)).padStart(2, '0');
  const minute = String((step % 4) * 15).padStart(2, '0');
  return `${hour}:${minute}`;
});

const CUSTOM_TIME = '__custom__';

function isQuarterHour(value: string) {
  return QUARTER_HOURS.includes(value);
}

function snapQuarterHour(value: string) {
  const [hour = 0, minute = 0] = value.split(':').map(Number);
  const total = Math.min(
    Math.round((hour * 60 + minute) / 15) * 15,
    23 * 60 + 45,
  );
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function addMinutes(value: string, minutes: number) {
  const [hour = 0, minute = 0] = value.split(':').map(Number);
  const total = Math.min(hour * 60 + minute + minutes, 23 * 60 + 45);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function TimeChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations('tutorAvailability');
  const [custom, setCustom] = useState(false);
  const showCustom = custom || !isQuarterHour(value);

  if (showCustom) {
    return (
      <span className="inline-flex items-center gap-1">
        <Input
          type="time"
          step={900}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-[7.5rem] px-2"
        />
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            onChange(snapQuarterHour(value || '09:00'));
            setCustom(false);
          }}
        >
          {t('hours.quarterHours')}
        </Button>
      </span>
    );
  }

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (!next || next === CUSTOM_TIME) {
          setCustom(true);
          return;
        }
        onChange(next);
      }}
    >
      <SelectTrigger className="h-8 w-[5.75rem]" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={CUSTOM_TIME}>{t('hours.customTime')}</SelectItem>
        {QUARTER_HOURS.map((time) => (
          <SelectItem key={time} value={time}>
            {time}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function WeeklyAvailability({
  control,
  children,
}: {
  control: Control<availabilityFormInput>;
  children: React.ReactNode;
}) {
  const t = useTranslations('tutorAvailability');
  const rules = useFieldArray({ control, name: 'rules' });
  const timeZone = useWatch({ control, name: 'timezone' });
  const { errors } = useFormState({ control, name: 'rules' });

  function setDay(weekday: number, next: boolean) {
    const indexes = rules.fields
      .map((field, index) => (field.weekday === weekday ? index : -1))
      .filter((index) => index >= 0);

    if (!next) {
      indexes.reverse().forEach((index) => rules.remove(index));
      return;
    }
    if (indexes.length === 0) {
      rules.append({ weekday, start_time: '09:00', end_time: '12:00' });
    }
  }

  function addRange(weekday: number) {
    const lastEnd =
      rules.fields
        .filter((field) => field.weekday === weekday)
        .map((field) => field.end_time)
        .sort()
        .at(-1) ?? '09:00';
    const start = isQuarterHour(lastEnd) ? lastEnd : snapQuarterHour(lastEnd);
    rules.append({
      weekday,
      start_time: start,
      end_time: addMinutes(start, 60),
    });
  }

  function copyMonday() {
    const monday = rules.fields.filter((field) => field.weekday === 1);
    if (monday.length === 0) return;
    rules.replace(
      [1, 2, 3, 4, 5, 6, 0].flatMap((weekday) =>
        monday.map((rule) => ({
          weekday,
          start_time: rule.start_time,
          end_time: rule.end_time,
        })),
      ),
    );
  }

  return (
    <section className="rounded-2xl p-4 ring-1 ring-foreground/10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium">{t('hours.title')}</h2>
        <p className="text-sm text-muted-foreground">
          {t('hours.inTimeZone', { timeZone })}
        </p>
      </div>
      <ul className="mt-2 flex flex-col">
        {DAYS.map(({ weekday, key }) => {
          const dayRules = rules.fields
            .map((field, index) => ({ field, index }))
            .filter((item) => item.field.weekday === weekday);
          const on = dayRules.length > 0;
          const day = t(`hours.days.${key}.short`);

          return (
            <li
              key={key}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground/10 py-3"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Switch
                  checked={on}
                  onCheckedChange={(next) => setDay(weekday, next)}
                  aria-label={t('hours.toggleDay', {
                    day: t(`hours.days.${key}.long`),
                  })}
                />
                <span className="w-8 text-sm font-medium">{day}</span>
                {on ? (
                  dayRules.map(({ field, index }) => {
                    const rangeErrors = errors.rules?.[index];
                    const message = rangeErrors?.end_time
                      ? t('validation.endAfterStart')
                      : rangeErrors?.start_time
                        ? t('validation.overlap')
                        : null;
                    return (
                      <span
                        key={field.id}
                        className="flex flex-wrap items-center gap-1"
                      >
                        <TimeChoice
                          label={t('hours.start')}
                          value={field.start_time}
                          onChange={(start_time) =>
                            rules.update(index, {
                              weekday,
                              start_time,
                              end_time: field.end_time,
                            })
                          }
                        />
                        <span aria-hidden="true">–</span>
                        <TimeChoice
                          label={t('hours.end')}
                          value={field.end_time}
                          onChange={(end_time) =>
                            rules.update(index, {
                              weekday,
                              start_time: field.start_time,
                              end_time,
                            })
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={t('hours.removeRange', {
                            start: field.start_time,
                            end: field.end_time,
                          })}
                          onClick={() => rules.remove(index)}
                        >
                          ×
                        </Button>
                        {message ? (
                          <span className="basis-full text-sm text-destructive">
                            {message}
                          </span>
                        ) : null}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {t('hours.unavailable')}
                  </span>
                )}
              </div>
              {on ? (
                <button
                  type="button"
                  className="text-sm text-muted-foreground"
                  onClick={() => addRange(weekday)}
                >
                  + {t('hours.addRange')}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-col gap-2 border-t border-foreground/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          disabled={
            rules.fields.filter((field) => field.weekday === 1).length === 0
          }
          title={
            rules.fields.some((field) => field.weekday === 1)
              ? undefined
              : t('hours.copyEmpty')
          }
          onClick={copyMonday}
        >
          <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} />
          {t('hours.copyToWeekdays')}
        </Button>
        <div className="w-full sm:w-auto [&_button]:w-full sm:[&_button]:w-auto">
          {children}
        </div>
      </div>
    </section>
  );
}
