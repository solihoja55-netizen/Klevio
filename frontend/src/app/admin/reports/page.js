import { ReportsView } from '@/components/admin/ReportsView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.reports);

export default function AdminReportsPage() {
  return <ReportsView />;
}
