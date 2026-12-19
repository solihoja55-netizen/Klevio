import { CourseView } from '@/components/course/CourseView';
import { titleOf } from '@/lib/dictionary';

// Название курса поставит CourseView, когда придёт ответ
export const generateMetadata = titleOf((ui) => ui.course.pageTitle);

export default async function CoursePage({ params }) {
  const { id } = await params;
  return <CourseView id={id} />;
}
