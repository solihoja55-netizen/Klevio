import { Catalog } from '@/components/course/Catalog';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.catalog.pageTitle };

export default function CoursesPage() {
  return <Catalog />;
}
