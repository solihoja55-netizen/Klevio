import { SuperOnly } from '@/components/admin/SuperOnly';
import { TeamView } from '@/components/admin/TeamView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.team);

export default function AdminTeamPage() {
  return (
    <SuperOnly>
      <TeamView />
    </SuperOnly>
  );
}
