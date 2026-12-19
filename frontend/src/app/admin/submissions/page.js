import { SubmissionsView } from '@/components/admin/SubmissionsView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.submissions);

export default function AdminSubmissionsPage() {
  return <SubmissionsView />;
}
