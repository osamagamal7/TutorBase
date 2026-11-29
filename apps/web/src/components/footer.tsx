import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function Footer() {
  const t = await getTranslations('landing.footer');

  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{t('tagline')}</p>
        <nav className="flex gap-4 text-sm">
          <Link href="/courses">{t('courses')}</Link>
          <Link href="/login">{t('logIn')}</Link>
          <Link href="/signup">{t('signUp')}</Link>
        </nav>
      </div>
    </footer>
  );
}
