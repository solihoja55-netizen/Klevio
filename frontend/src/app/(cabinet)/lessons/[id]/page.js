import { LessonView } from '@/components/lesson/LessonView';
import { titleOf } from '@/lib/dictionary';

// Название урока поставит LessonContent, когда придёт ответ
export const generateMetadata = titleOf((ui) => ui.lesson.pageTitle);

export default async function LessonPage({ params }) {
  const { id } = await params;
  return <LessonView id={id} />;
}
