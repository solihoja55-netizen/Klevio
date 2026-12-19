import { WordsView } from '@/components/cabinet/WordsView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.words);

export default function WordsPage() {
  return <WordsView />;
}
