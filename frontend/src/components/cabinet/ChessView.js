'use client';

import ru from '@/locales/ru.json';
import { DailyPuzzle } from './DailyPuzzle';

// Страница задачи дня. Сюда ведёт задание дня у всех, кто сейчас учит не шахматы
export function ChessView() {
  return (
    <>
      <h1>{ru.cabinet.chess.title}</h1>
      <DailyPuzzle />
    </>
  );
}
