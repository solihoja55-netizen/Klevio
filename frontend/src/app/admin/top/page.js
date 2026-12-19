import { TopAdminView } from '@/components/admin/TopAdminView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.top);

export default function AdminTopPage() {
  return <TopAdminView />;
}
