'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  availabilityFormInput,
  availabilityFormSchema,
} from '@tutorbase/shared';
import { useForm } from 'react-hook-form';
import { TutorProfile } from './tutor-profile';
import { WeeklyAvailability } from './weekly-availability';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import {
  useMe,
  useUpdateMe,
  useUpdateTutorProfile,
  useUpdateAvailability,
} from '@/hooks';

export function TutorAvailability() {
  const t = useTranslations('tutorAvailability');
  const me = useMe();
  const saveProfile = useUpdateTutorProfile();
  const saveMe = useUpdateMe();
  const saveHours = useUpdateAvailability();
  const pending =
    saveProfile.isPending || saveMe.isPending || saveHours.isPending;

  const form = useForm<availabilityFormInput>({
    resolver: zodResolver(availabilityFormSchema),
    defaultValues: {
      bio: '',
      meeting_link: '',
      session_minutes: 60,
      timezone: 'Europe/Berlin',
      rules: [],
    },
  });

  async function onSubmit(values: availabilityFormInput) {
    if (!me.data) return;

    const { bio, meeting_link, session_minutes, timezone, rules } = values;
    await Promise.all([
      saveProfile.mutateAsync({ bio, meeting_link, session_minutes }),
      saveMe.mutateAsync({
        name: me.data.name,
        locale: me.data.locale,
        timezone,
      }),
      saveHours.mutateAsync({ rules }),
    ]);
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
    >
      <TutorProfile control={form.control} />
      <WeeklyAvailability control={form.control}>
        <Button type="submit" disabled={pending || !me.data}>
          {pending ? t('saving') : t('save')}
        </Button>{' '}
      </WeeklyAvailability>
    </form>
  );
}
