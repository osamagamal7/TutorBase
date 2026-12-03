'use client';

import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { languages, levelKey, subjectKey } from './course-labels';

export type CourseFilterKey = 'subject' | 'level' | 'language';

type CourseFiltersProps = {
  search: string;
  subject?: string;
  level?: string;
  language?: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (key: CourseFilterKey, value: string | null) => void;
};

export function CourseFilters({
  search,
  subject,
  level,
  language,
  onSearchChange,
  onFilterChange,
}: CourseFiltersProps) {
  const t = useTranslations('courses');
  const tLanding = useTranslations('landing');

  return (
    <>
      <Input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={t('searchPlaceholder')}
        aria-label={t('searchPlaceholder')}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Select
          value={subject ?? 'all'}
          onValueChange={(value) => onFilterChange('subject', value)}
        >
          <SelectTrigger
            aria-label={t('filters.subject')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? tLanding(
                      `subjects.${subjectKey[value as keyof typeof subjectKey]}`,
                    )
                  : t('allSubjects')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allSubjects')}</SelectItem>
            {Object.entries(subjectKey).map(([subjectOption, key]) => (
              <SelectItem key={subjectOption} value={subjectOption}>
                {tLanding(`subjects.${key}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={level ?? 'all'}
          onValueChange={(value) => onFilterChange('level', value)}
        >
          <SelectTrigger
            aria-label={t('filters.level')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? tLanding(
                      `levels.${levelKey[value as keyof typeof levelKey]}`,
                    )
                  : t('allLevels')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allLevels')}</SelectItem>
            {Object.entries(levelKey).map(([levelOption, key]) => (
              <SelectItem key={levelOption} value={levelOption}>
                {tLanding(`levels.${key}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={language ?? 'all'}
          onValueChange={(value) => onFilterChange('language', value)}
        >
          <SelectTrigger
            aria-label={t('filters.language')}
            className="w-full sm:w-44"
          >
            <SelectValue>
              {(value: string | null) =>
                value && value !== 'all'
                  ? t(`language.${value as (typeof languages)[number]}`)
                  : t('allLanguages')
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allLanguages')}</SelectItem>
            {languages.map((languageOption) => (
              <SelectItem key={languageOption} value={languageOption}>
                {t(`language.${languageOption}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
