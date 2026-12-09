'use client';

import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useTranslations } from 'next-intl';
import { use } from 'react';

import { Button } from '@/components/ui/button';
import { useMyCourses, usePublishCourse, useUnpublishCourse } from '@/hooks';
import { Link } from '@/i18n/navigation';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { CourseDetails } from './course-details';
import UploadMaterials from './upload-materials';

export default function UpdateCourse({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const courses = useMyCourses();
  const course = courses.data?.find((item) => item.id === id);
  const t = useTranslations('tutorCourses.status');
  const tEditor = useTranslations('courseEditor');
  const publishCourse = usePublishCourse();
  const unpublishCourse = useUnpublishCourse();

  if (courses.isPending) {
    return <div>Loading...</div>;
  }

  if (courses.isError) {
    return <div>Error: {courses.error.message}</div>;
  }

  if (!course) {
    return <div>Course not found</div>;
  }

  return (
    <div>
      <Button
        nativeButton={false}
        variant="ghost"
        className="h-auto px-0 text-muted-foreground"
        render={<Link href="/tutor" />}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
        {tEditor('back')}
      </Button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="font-heading text-2xl font-semibold">
            {course.title}
          </h1>
          <Badge
            variant={course.status === 'published' ? 'default' : 'secondary'}
          >
            {t(course.status)}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            nativeButton={false}
            variant="outline"
            render={<Link href={`/courses/${course.slug}`} />}
          >
            {tEditor('viewPublic')}
          </Button>
          <Button
            disabled={
              (course.status === 'draft' && course.material_count === 0) ||
              publishCourse.isPending ||
              unpublishCourse.isPending
            }
            onClick={() =>
              course.status === 'published'
                ? unpublishCourse.mutate(course.id)
                : publishCourse.mutate(course.id)
            }
          >
            {course.status === 'published'
              ? unpublishCourse.isPending
                ? tEditor('unpublishing')
                : tEditor('unpublish')
              : publishCourse.isPending
                ? tEditor('publishing')
                : tEditor('publish')}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList variant="line">
          <TabsTrigger value="details">{tEditor('tabs.details')}</TabsTrigger>
          <TabsTrigger value="materials">
            {tEditor('tabs.materials')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <CourseDetails course={course} />
        </TabsContent>
        <TabsContent value="materials">
          <UploadMaterials />
        </TabsContent>
      </Tabs>
    </div>
  );
}
