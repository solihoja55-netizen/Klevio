import { TopAdminView } from '@/components/admin/TopAdminView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.top };

export default function AdminTopPage() {
  return <TopAdminView />;
}
