import { CategoryView } from '@/components/course/CategoryView';
import { titleOf } from '@/lib/dictionary';

// Название раздела поставит CategoryView, когда придёт ответ
export const generateMetadata = titleOf((ui) => ui.category.pageTitle);

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}
