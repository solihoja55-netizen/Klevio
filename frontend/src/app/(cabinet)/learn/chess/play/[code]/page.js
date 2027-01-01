import { MatchView } from '@/components/cabinet/chess/match/MatchView';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.chess.match.play);

// Партия с другом. Код в адресе — он же ссылка-приглашение
export default async function MatchPage({ params }) {
  const { code } = await params;
  return <MatchView key={code} code={code} />;
}
