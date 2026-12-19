import { NotesView } from '@/components/cabinet/NotesView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.notes);

export default function NotesPage() {
  return <NotesView />;
}
