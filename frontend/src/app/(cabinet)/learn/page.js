import { LearnView } from '@/components/cabinet/LearnView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.learn);

export default function LearnPage() {
  return <LearnView />;
}
