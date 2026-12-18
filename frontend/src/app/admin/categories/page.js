import { CategoriesView } from '@/components/admin/CategoriesView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.categories };

export default function AdminCategoriesPage() {
  return <CategoriesView />;
}
