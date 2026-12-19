import { CoursesView } from '@/components/admin/CoursesView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.courses);

export default function AdminCoursesPage() {
  return <CoursesView />;
}
