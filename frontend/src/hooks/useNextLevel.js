import { hasFlag } from '@/components/course/Flag';
import { getNextLevel } from '@/lib/levels';
import { useApi } from './useApi';

// Курс следующего уровня того же языка: { data, error, isLoading, reload }.
// data: null, если курс не языковой, уровень последний или следующий уровень скрыт
export function useNextLevel(course) {
  const level = course && hasFlag(course.track) ? getNextLevel(course.level) : null;
  const state = useApi(level && `/courses?track=${course.track}&level=${level}`);
  return { ...state, data: state.data?.[0] ?? null };
}
