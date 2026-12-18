import { NotesView } from '@/components/cabinet/NotesView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.notes };

export default function NotesPage() {
  return <NotesView />;
}
