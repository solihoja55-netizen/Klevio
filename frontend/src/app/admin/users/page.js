import { UsersView } from '@/components/admin/UsersView';
import { adminTitleOf } from '@/lib/dictionary';

export const generateMetadata = adminTitleOf((admin) => admin.nav.users);

export default function AdminUsersPage() {
  return <UsersView />;
}
