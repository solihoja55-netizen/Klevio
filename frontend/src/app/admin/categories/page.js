import { CategoriesView } from '@/components/admin/CategoriesView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.categories);

export default function AdminCategoriesPage() {
  return <CategoriesView />;
}
