import type { Metadata } from 'next';
import { Geist, Geist_Mono, Outfit, Public_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { locale } from 'next/root-params';
import './globals.css';
import { QueryProvider } from '@/components/query-provider';
import { cn } from '@/lib/utils';
import { routing } from '@/i18n/routing';

const publicSansHeading = Public_Sans({
  subsets: ['latin'],
  variable: '--font-heading',
});

const outfit = Outfit({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:4100',
  ),
  title: {
    default: 'Tutorbase',
    template: '%s · Tutorbase',
  },
  description:
    'Courses, materials, live sessions, and an Ask-this-course assistant with independent tutors.',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
}: LayoutProps<'/[locale]'>) {
  return (
    <html
      lang={await locale()}
      className={cn(
        'dark',
        'h-full',
        'antialiased',
        geistSans.variable,
        geistMono.variable,
        'font-sans',
        outfit.variable,
        publicSansHeading.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <QueryProvider>{children}</QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
