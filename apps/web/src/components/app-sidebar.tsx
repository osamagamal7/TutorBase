'use client';

import { useTranslations } from 'next-intl';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useMockRole } from '@/components/mock-role';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useLogout } from '@/hooks/use-auth';

export function AppSidebar() {
  const t = useTranslations('appNav');
  const { role } = useMockRole();
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();

  const menuItems =
    role === 'tutor'
      ? [
          { label: t('myCourses'), href: '/tutor' },
          { label: t('availability'), href: '/tutor/availability' },
        ]
      : [{ label: t('browseCourses'), href: '/courses' }];

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/" className="px-2 text-2xl font-bold">
          Tutorbase
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                isActive={pathname === item.href}
                render={<Link href={item.href} />}
              >
                {item.label}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                logout.mutate(undefined, {
                  onSuccess: () => router.push('/'),
                });
              }}
            >
              {t('logOut')}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}
