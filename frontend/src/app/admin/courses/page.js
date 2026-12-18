import { CoursesView } from '@/components/admin/CoursesView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.courses };

export default function AdminCoursesPage() {
  return <CoursesView />;
}
