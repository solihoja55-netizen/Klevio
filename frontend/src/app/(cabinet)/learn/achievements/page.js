import { AchievementsView } from '@/components/achievements/AchievementsView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.achievements);

export default function AchievementsPage() {
  return <AchievementsView />;
}
