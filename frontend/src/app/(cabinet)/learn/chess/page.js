import { ChessView } from '@/components/cabinet/ChessView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.chess.title);

export default function ChessPage() {
  return <ChessView />;
}
