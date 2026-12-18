import { ProfileView } from '@/components/profile/ProfileView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.profile };

export default function ProfilePage() {
  return <ProfileView />;
}
