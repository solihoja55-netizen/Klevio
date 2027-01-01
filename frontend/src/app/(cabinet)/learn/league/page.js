import { LeagueView } from '@/components/league/LeagueView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.league);

export default function LeaguePage() {
  return <LeagueView />;
}
