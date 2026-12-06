import { Suspense } from 'react';

import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { MockRoleProvider } from '@/components/mock-role';
import { MockRoleSwitcher } from '@/components/mock-role-switcher';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MockRoleProvider>
      <SidebarProvider>
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <SidebarInset>
          <header className="flex items-center gap-2 border-b bg-background p-2">
            <SidebarTrigger />
            <div className="flex w-full items-center justify-end gap-2 p-2">
              {process.env.NODE_ENV === 'development' ? (
                <MockRoleSwitcher />
              ) : null}
              <Suspense fallback={null}>
                <LocaleSwitcher />
              </Suspense>
              <Avatar>
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>TB</AvatarFallback>
              </Avatar>
            </div>
          </header>
          <div className="flex-1 p-4">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </MockRoleProvider>
  );
}
