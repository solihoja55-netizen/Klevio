'use client';

import { useSearchParams } from 'next/navigation';
import { BackLink } from '@/components/course/BackLink';
import { useLocale } from '@/context/LocaleContext';
import { DailyPuzzle } from '../DailyPuzzle';
import { ChessGame } from './ChessGame';
import { ChessHome } from './ChessHome';
import { ChessTrainer } from './ChessTrainer';
import { MatchSetup } from './match/MatchSetup';

// Страница «Шахматы». Что открыто, хранится в адресе: ?tab=bot. Оно останется после обновления страницы.
// Партия хранится отдельно (useChessGame), поэтому не пропадёт, если уйти и вернуться
export function ChessRoom() {
  const { ui } = useLocale();
  const t = ui.cabinet;
  const tab = useSearchParams().get('tab');
  const tabs = {
    bot: { title: t.chessRoom.titles.bot, view: <ChessGame key="bot" mode="bot" /> },
    online: { title: ui.chess.match.play, view: <MatchSetup /> },
    friend: { title: t.chessRoom.titles.friend, view: <ChessGame key="friend" mode="friend" /> },
    puzzles: { title: t.chessRoom.titles.puzzles, view: <ChessTrainer /> },
    daily: { title: t.chess.title, view: <DailyPuzzle /> },
  };
  const found = Object.hasOwn(tabs, tab ?? '') && tabs[tab];
  if (!found) {
    return <ChessHome />;
  }
  return (
    <>
      <BackLink href="/learn/chess" text={t.nav.chess} />
      <h1>{found.title}</h1>
      {found.view}
    </>
  );
}
