import { LessonEditor } from '@/components/admin/LessonEditor';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.lesson.pageTitle);

export default async function AdminLessonPage({ params }) {
  const { id } = await params;
  return <LessonEditor key={id} id={id} />;
}
