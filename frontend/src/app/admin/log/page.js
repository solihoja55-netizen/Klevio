import { LogView } from '@/components/admin/LogView';
import { SuperOnly } from '@/components/admin/SuperOnly';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.log);

export default function AdminLogPage() {
  return (
    <SuperOnly>
      <LogView />
    </SuperOnly>
  );
}
