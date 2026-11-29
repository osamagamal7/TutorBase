import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { CardSkeleton } from '@/components/loading-skeleton';
import { useTranslations } from 'next-intl';

export default function Dashboard() {
  const t = useTranslations('HomePage');
  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        description={t('dashboard.description')}
        actions={<Button>{t('dashboard.actions.newCourse')}</Button>}
      />

      <CardSkeleton count={12} />
    </>
  );
}
