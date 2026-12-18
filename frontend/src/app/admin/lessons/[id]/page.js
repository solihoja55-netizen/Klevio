import { LessonEditor } from '@/components/admin/LessonEditor';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.lesson.pageTitle };

export default async function AdminLessonPage({ params }) {
  const { id } = await params;
  return <LessonEditor key={id} id={id} />;
}
