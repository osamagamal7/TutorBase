'use client';

import { useMe } from '@/hooks/use-auth';
import AppShell from '@/components/app-shell';
import PublicShell from '@/components/public-shell';

export default function CoursesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = useMe();

  if (me.data) return <AppShell>{children}</AppShell>;
  return <PublicShell>{children}</PublicShell>;
}
