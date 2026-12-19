import { TopView } from '@/components/cabinet/TopView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.top);

export default function TopPage() {
  return <TopView />;
}
