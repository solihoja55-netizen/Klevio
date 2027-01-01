import { ChessRoom } from '@/components/cabinet/chess/ChessRoom';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.cabinet.nav.chess);

export default function ChessPage() {
  return <ChessRoom />;
}
