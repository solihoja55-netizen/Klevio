import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useLocale } from '@/context/LocaleContext';

// Загрузка и ошибка одинаковы на всех страницах кабинета.
// state — результат useApi или usePages, children — функция, она получает готовые данные
export function PageState({ state, children }) {
  const { getErrorText } = useLocale();
  if (state.error) {
    return <ErrorState text={getErrorText(state.error)} onRetry={state.reload} />;
  }
  if (!state.data) {
    return <Loader />;
  }
  return children(state.data);
}
