import { HomeworkView } from '@/components/cabinet/HomeworkView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.homework);

export default function HomeworkPage() {
  return <HomeworkView />;
}
