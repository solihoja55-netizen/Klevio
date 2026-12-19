import { ProfileView } from '@/components/profile/ProfileView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.profile);

export default function ProfilePage() {
  return <ProfileView />;
}
