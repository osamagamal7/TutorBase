'use client';

import { useTranslations } from 'next-intl';

import { useMockRole, type MockRole } from '@/components/mock-role';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function MockRoleSwitcher() {
  const t = useTranslations('appNav');
  const { role, setRole } = useMockRole();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
        {role === 'tutor' ? t('roleTutor') : t('roleStudent')}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={role}
          onValueChange={(value) => {
            if (value === 'tutor' || value === 'student') {
              setRole(value satisfies MockRole);
            }
          }}
        >
          <DropdownMenuRadioItem value="tutor" closeOnClick>
            {t('roleTutor')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="student" closeOnClick>
            {t('roleStudent')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
