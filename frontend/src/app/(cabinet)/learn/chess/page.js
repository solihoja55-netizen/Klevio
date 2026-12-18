import { ChessView } from '@/components/cabinet/ChessView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.nav.chess };

export default function ChessPage() {
  return <ChessView />;
}
