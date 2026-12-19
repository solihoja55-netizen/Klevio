import { useEffect } from 'react';
import { useLocale } from '@/context/LocaleContext';

// Название курса или раздела приходит с сервера позже страницы, поэтому заголовок вкладки ставим сами
export function usePageTitle(title) {
  const { code } = useLocale();

  useEffect(() => {
    if (title) {
      document.title = `${title} | Klevio`;
    }
  }, [title, code]);
}
