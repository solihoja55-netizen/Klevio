import { LessonView } from '@/components/lesson/LessonView';
import ru from '@/locales/ru.json';

// Название урока поставит LessonContent, когда придёт ответ
export const metadata = { title: ru.lesson.pageTitle };

export default async function LessonPage({ params }) {
  const { id } = await params;
  return <LessonView id={id} />;
}
