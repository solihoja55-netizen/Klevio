import { ChessView } from '@/components/cabinet/ChessView';
import ru from '@/locales/ru.json';

export const metadata = { title: ru.cabinet.chess.title };

export default function ChessPage() {
  return <ChessView />;
}
