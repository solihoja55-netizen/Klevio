import { LogView } from '@/components/admin/LogView';
import { SuperOnly } from '@/components/admin/SuperOnly';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.log };

export default function AdminLogPage() {
  return (
    <SuperOnly>
      <LogView />
    </SuperOnly>
  );
}
