import { CardSkeleton } from '@/components/loading-skeleton';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { FeaturedCourses } from './featured-courses';

import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('landing');

  return {
    title: { absolute: t('meta.title') },
    description: t('meta.description'),
    openGraph: {
      title: t('meta.title'),
      description: t('meta.description'),
      type: 'website',
    },
  };
}

export default async function LandingPage() {
  const t = await getTranslations('landing');

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-12">
      <section className="flex flex-col gap-6 py-8">
        <h1 className="font-heading text-4xl font-semibold  sm:text-5xl">
          {t('hero.title')}
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          {t('hero.lead')}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" render={<Link href="/courses"></Link>}>
            {t('hero.findCourse')}
          </Button>
          <Button
            size="lg"
            variant={'outline'}
            render={<Link href="/signup"></Link>}
          >
            {t('hero.startTeaching')}
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="features-heading"
        className="flex flex-col gap-8"
      >
        <h2
          id="features-heading"
          className="font-heading text-2xl font-semibold"
        >
          {t('features.title')}
        </h2>

        <div className="grid gap-4 md:grid-cols-3 ">
          {(['materials', 'sessions', 'quizzes'] as const).map((key) => (
            <article
              key={key}
              className="flex flex-col gap-2 rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
            >
              <h3 className="font-heading text-base font-medium">
                {t(`features.${key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(`features.${key}.text`)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading" className="flex flex-col gap-8">
        <h2 id="how-heading" className="font-heading text-2xl font-semibold">
          {t('how.title')}
        </h2>
        <div className="grid gap-10 md:grid-cols-2">
          <StepColumn
            id="how-tutors"
            title={t('how.tutors.title')}
            steps={(['profile', 'materials', 'publish'] as const).map(
              (step) => ({
                title: t(`how.tutors.steps.${step}.title`),
                text: t(`how.tutors.steps.${step}.text`),
              }),
            )}
          />
          <StepColumn
            id="how-students"
            title={t('how.students.title')}
            steps={(['enroll', 'study', 'book'] as const).map((step) => ({
              title: t(`how.students.steps.${step}.title`),
              text: t(`how.students.steps.${step}.text`),
            }))}
          />
        </div>
      </section>
      <Suspense fallback={<CardSkeleton count={3} />}>
        <FeaturedCourses />
      </Suspense>
    </div>
  );
}

function StepColumn({
  id,
  title,
  steps,
}: {
  id: string;
  title: string;
  steps: readonly { title: string; text: string }[];
}) {
  return (
    <div className="flex flex-col gap-4 bg-card p-6 ring-1 ring-foreground/10 rounded-2xl">
      <h3 id={id} className="font-heading text-lg font-medium">
        {title}
      </h3>
      <ol aria-labelledby={id} className="flex flex-col gap-4">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-sm">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h4 className="font-medium">{step.title}</h4>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
