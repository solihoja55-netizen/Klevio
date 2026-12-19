'use client';

import { useLocale } from '@/context/LocaleContext';
import { DailyPuzzle } from './DailyPuzzle';

// Страница задачи дня. Сюда ведёт задание дня у всех, кто сейчас учит не шахматы
export function ChessView() {
  const { ui } = useLocale();
  return (
    <>
      <h1>{ui.cabinet.chess.title}</h1>
      <DailyPuzzle />
    </>
  );
}
