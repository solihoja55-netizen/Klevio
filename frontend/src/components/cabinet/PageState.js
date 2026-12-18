import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';

// Загрузка и ошибка одинаковы на всех страницах кабинета.
// state — результат useApi или usePages, children — функция, она получает готовые данные
export function PageState({ state, children }) {
  if (state.error) {
    return <ErrorState text={state.error.message} onRetry={state.reload} />;
  }
  if (!state.data) {
    return <Loader />;
  }
  return children(state.data);
}
