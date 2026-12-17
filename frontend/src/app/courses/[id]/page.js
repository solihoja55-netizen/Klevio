import { CourseView } from '@/components/course/CourseView';
import ru from '@/locales/ru.json';

// Название курса поставит CourseView, когда придёт ответ
export const metadata = { title: ru.course.pageTitle };

export default async function CoursePage({ params }) {
  const { id } = await params;
  return <CourseView id={id} />;
}
