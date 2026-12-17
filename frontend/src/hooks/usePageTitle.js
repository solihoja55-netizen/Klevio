import { useEffect } from 'react';

// Название курса или раздела приходит с сервера позже страницы, поэтому заголовок вкладки ставим сами
export function usePageTitle(title) {
  useEffect(() => {
    if (title) {
      document.title = `${title} | Klevio`;
    }
  }, [title]);
}
