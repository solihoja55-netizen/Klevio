import { UsersView } from '@/components/admin/UsersView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.admin.nav.users };

export default function AdminUsersPage() {
  return <UsersView />;
}
