import { CategoryView } from '@/components/course/CategoryView';
import ru from '@/locales/ru.json';

// Название раздела поставит CategoryView, когда придёт ответ
export const metadata = { title: ru.category.pageTitle };

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}
