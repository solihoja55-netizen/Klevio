import { CourseView } from '@/components/admin/CourseView';

// Название курса поставит CourseView, когда придёт ответ
export default async function AdminCoursePage({ params }) {
  const { id } = await params;
  return <CourseView id={id} />;
}
