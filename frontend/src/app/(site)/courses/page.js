import { Catalog } from '@/components/course/Catalog';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.catalog.pageTitle);

export default function CoursesPage() {
  return <Catalog />;
}
