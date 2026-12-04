import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';

import { SignupForm } from './signup-form';

export default async function SignupPage() {
  const t = await getTranslations('auth.signUp');

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12">
      <div>
        <h1 className="font-heading text-3xl font-semibold">{t('title')}</h1>
        <p className="text-muted-foreground">{t('description')}</p>
      </div>
      <Suspense fallback={null}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
