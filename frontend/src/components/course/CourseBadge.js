import { isChess } from '@/lib/chess/isChess';
import { Flag, hasFlag } from './Flag';

// Значок курса: флаг языка, шахматная фигура, эмодзи или уровень
export function CourseBadge({ course }) {
  if (hasFlag(course.track)) {
    return <Flag track={course.track} />;
  }
  return isChess(course) ? '♟️' : (course.icon ?? course.level);
}
