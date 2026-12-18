import { ReportsView } from '@/components/admin/ReportsView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.reports };

export default function AdminReportsPage() {
  return <ReportsView />;
}
