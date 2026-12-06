'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CourseInputSchema, type CourseInput } from '@tutorbase/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useDeleteCourse, useUpdateCourse } from '@/hooks/use-courses';
import { useRouter } from '@/i18n/navigation';
import type { MyCourse } from '@/lib/api/client';

import {
  languages,
  levelKey,
  subjectKey,
} from '../../../../(browse)/courses/course-labels';

export function CourseDetails({ course }: { course: MyCourse }) {
  const t = useTranslations('courseEditor');
  const tCourses = useTranslations('tutorCourses');
  const tLanding = useTranslations('landing');
  const tCatalogue = useTranslations('courses');
  const updateCourse = useUpdateCourse();
  const removeCourse = useDeleteCourse();
  const router = useRouter();
  const [preview, setPreview] = useState(false);
  const canDelete = course.status === 'draft' && course.student_count === 0;

  const form = useForm<CourseInput>({
    resolver: zodResolver(CourseInputSchema),
    defaultValues: {
      title: course.title,
      description: course.description,
      subject: course.subject,
      level: course.level,
      language: course.language,
    },
  });

  function onSubmit(values: CourseInput) {
    updateCourse.mutate({ id: course.id, input: values });
  }

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        {updateCourse.error ? (
          <p className="text-sm text-destructive" role="alert">
            {updateCourse.error.message}
          </p>
        ) : null}

        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t('fields.title')}</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? (
                <FieldError>{tCourses('validation.title')}</FieldError>
              ) : null}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex flex-wrap items-baseline gap-2">
                <FieldLabel htmlFor={field.name}>
                  {t('fields.description')}
                </FieldLabel>
                <span className="text-sm text-muted-foreground">
                  <button
                    type="button"
                    className={
                      preview ? undefined : 'font-medium text-foreground'
                    }
                    onClick={() => setPreview(false)}
                  >
                    {t('fields.write')}
                  </button>
                  {' | '}
                  <button
                    type="button"
                    className={
                      preview ? 'font-medium text-foreground' : undefined
                    }
                    onClick={() => setPreview(true)}
                  >
                    {t('fields.preview')}
                  </button>
                </span>
              </div>
              {preview ? (
                <div className="min-h-16 whitespace-pre-wrap rounded-xl border border-input px-3 py-3 text-sm">
                  {field.value}
                </div>
              ) : (
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                />
              )}
              {fieldState.invalid ? (
                <FieldError>{tCourses('validation.description')}</FieldError>
              ) : null}
            </Field>
          )}
        />

        <div className="grid gap-4 md:grid-cols-3">
          <Controller
            name="subject"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t('fields.subject')}</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue>
                      {(value: string | null) =>
                        value
                          ? tLanding(
                              `subjects.${subjectKey[value as keyof typeof subjectKey]}`,
                            )
                          : null
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(subjectKey).map(([subject, key]) => (
                      <SelectItem key={subject} value={subject}>
                        {tLanding(`subjects.${key}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid ? (
                  <FieldError>{tCourses('validation.subject')}</FieldError>
                ) : null}
              </Field>
            )}
          />

          <Controller
            name="level"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t('fields.level')}</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue>
                      {(value: string | null) =>
                        value
                          ? tLanding(
                              `levels.${levelKey[value as keyof typeof levelKey]}`,
                            )
                          : null
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(levelKey).map(([level, key]) => (
                      <SelectItem key={level} value={level}>
                        {tLanding(`levels.${key}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid ? (
                  <FieldError>{tCourses('validation.level')}</FieldError>
                ) : null}
              </Field>
            )}
          />

          <Controller
            name="language"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t('fields.language')}</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    if (value) field.onChange(value);
                  }}
                >
                  <SelectTrigger
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue>
                      {(value: string | null) =>
                        value
                          ? tCatalogue(
                              `language.${value as (typeof languages)[number]}`,
                            )
                          : null
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((language) => (
                      <SelectItem key={language} value={language}>
                        {tCatalogue(`language.${language}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid ? (
                  <FieldError>{tCourses('validation.language')}</FieldError>
                ) : null}
              </Field>
            )}
          />
        </div>
      </FieldGroup>

      <div className="flex justify-end">
        <Button type="submit" disabled={updateCourse.isPending}>
          {updateCourse.isPending ? t('saving') : t('save')}
        </Button>
      </div>

      <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed p-4">
        <p className="font-medium">{t('danger.title')}</p>
        <p className="text-sm text-muted-foreground">{t('danger.text')}</p>
        {removeCourse.error ? (
          <p className="text-sm text-destructive" role="alert">
            {removeCourse.error.message}
          </p>
        ) : null}
        <Dialog>
          <DialogTrigger
            render={
              <Button type="button" variant="outline" disabled={!canDelete} />
            }
          >
            {t('danger.delete')}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('danger.confirmTitle')}</DialogTitle>
              <DialogDescription>{t('danger.confirmText')}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                {t('danger.cancel')}
              </DialogClose>
              <Button
                type="button"
                variant="destructive"
                disabled={removeCourse.isPending}
                onClick={() =>
                  removeCourse.mutate(course.id, {
                    onSuccess: () => router.push('/tutor'),
                  })
                }
              >
                {removeCourse.isPending
                  ? t('danger.deleting')
                  : t('danger.confirm')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </form>
  );
}
