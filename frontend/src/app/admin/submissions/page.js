import { SubmissionsView } from '@/components/admin/SubmissionsView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.submissions };

export default function AdminSubmissionsPage() {
  return <SubmissionsView />;
}
