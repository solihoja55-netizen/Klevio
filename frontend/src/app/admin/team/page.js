import { SuperOnly } from '@/components/admin/SuperOnly';
import { TeamView } from '@/components/admin/TeamView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.team };

export default function AdminTeamPage() {
  return (
    <SuperOnly>
      <TeamView />
    </SuperOnly>
  );
}
