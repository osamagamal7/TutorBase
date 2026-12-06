'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CourseInputSchema, type CourseInput } from '@tutorbase/shared';
import { useTranslations } from 'next-intl';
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
import { useCreateCourse } from '@/hooks/use-courses';
import { useRouter } from '@/i18n/navigation';

export function CreateCourseDraft() {
  const t = useTranslations('tutorCourses');
  const createCourse = useCreateCourse();
  const router = useRouter();

  const form = useForm<Pick<CourseInput, 'title'>>({
    resolver: zodResolver(CourseInputSchema.pick({ title: true })),
    defaultValues: {
      title: '',
    },
  });

  function onSubmit(values: Pick<CourseInput, 'title'>) {
    createCourse.mutate(values, {
      onSuccess: (course) => {
        router.push(`/tutor/courses/${course.id}`);
      },
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {createCourse.error ? (
          <p className="text-sm text-destructive" role="alert">
            {createCourse.error.message}
          </p>
        ) : null}

        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t('create.titleLabel')}
              </FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : null}
            </Field>
          )}
        />
      </FieldGroup>

      <Button
        className="mt-6 w-full"
        type="submit"
        disabled={createCourse.isPending}
      >
        {createCourse.isPending ? t('create.submitting') : t('create.submit')}
      </Button>
    </form>
  );
}

export function NewCourseDialog({ label }: { label: string }) {
  const t = useTranslations('tutorCourses');

  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" />}>{label}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('create.title')}</DialogTitle>
          <DialogDescription>{t('create.description')}</DialogDescription>
        </DialogHeader>
        <CreateCourseDraft />
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t('create.cancel')}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
