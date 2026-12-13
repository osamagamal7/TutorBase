'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Controller, type Control } from 'react-hook-form';
import { type availabilityFormInput } from '@tutorbase/shared';
import { cn } from 'cn';

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const timeZones = Intl.supportedValuesOf('timeZone');
const sessionLengths = [30, 45, 60] as const;

export function TutorProfile({
  control,
}: {
  control: Control<availabilityFormInput>;
}) {
  const t = useTranslations('tutorAvailability');
  const [timeZoneQuery, setTimeZoneQuery] = useState('');
  const visibleTimeZones = timeZones.filter((zone) =>
    zone.toLowerCase().includes(timeZoneQuery.trim().toLowerCase()),
  );

  return (
    <section className="rounded-2xl p-4 ring-1 ring-foreground/10">
      <h2 className="font-medium">{t('profile.title')}</h2>
      <FieldGroup className="mt-4 gap-4">
        <Controller
          name="bio"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t('profile.bio')}</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                placeholder={t('profile.bioPlaceholder')}
                aria-invalid={fieldState.invalid}
                className="min-h-24"
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : null}
            </Field>
          )}
        />
        <Controller
          name="meeting_link"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t('profile.meetingLink')}
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="url"
                inputMode="url"
                placeholder={t('profile.meetingLinkPlaceholder')}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : null}
            </Field>
          )}
        />
        <Controller
          name="timezone"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t('profile.timeZone')}
              </FieldLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value);
                }}
                onOpenChange={(open) => {
                  if (!open) setTimeZoneQuery('');
                }}
              >
                <SelectTrigger
                  id={field.name}
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue>{(value: string | null) => value}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <div
                    className="p-2"
                    onKeyDown={(event) => event.stopPropagation()}
                    onPointerDown={(event) => event.stopPropagation()}
                  >
                    <Input
                      value={timeZoneQuery}
                      placeholder={t('profile.timeZoneSearch')}
                      aria-label={t('profile.timeZoneSearch')}
                      onChange={(event) => setTimeZoneQuery(event.target.value)}
                    />
                  </div>
                  {visibleTimeZones.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-muted-foreground">
                      {t('profile.noTimeZones')}
                    </p>
                  ) : (
                    visibleTimeZones.map((zone) => (
                      <SelectItem key={zone} value={zone}>
                        {zone}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : null}
            </Field>
          )}
        />
        <Controller
          name="session_minutes"
          control={control}
          render={({ field, fieldState }) => (
            <FieldSet data-invalid={fieldState.invalid} className="gap-2">
              <FieldLegend variant="label">
                {t('profile.sessionLength')}
              </FieldLegend>
              <RadioGroup
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                aria-invalid={fieldState.invalid}
                className="flex w-auto flex-row flex-wrap gap-2"
              >
                {sessionLengths.map((minutes) => (
                  <label
                    key={minutes}
                    htmlFor={`session-length-${minutes}`}
                    className={cn(
                      'inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-sm font-medium',
                      'border-border bg-input/30 text-foreground',
                      'has-data-checked:border-foreground has-data-checked:bg-foreground has-data-checked:text-background',
                      'has-[:focus-visible]:border-ring has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                    )}
                  >
                    <RadioGroupItem
                      value={minutes}
                      id={`session-length-${minutes}`}
                      className="sr-only"
                      aria-invalid={fieldState.invalid}
                    />
                    {t('profile.minutes', { count: minutes })}
                  </label>
                ))}
              </RadioGroup>
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : null}
            </FieldSet>
          )}
        />
      </FieldGroup>
    </section>
  );
}
