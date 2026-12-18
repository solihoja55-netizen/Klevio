import { WordsView } from '@/components/cabinet/WordsView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.words };

export default function WordsPage() {
  return <WordsView />;
}
