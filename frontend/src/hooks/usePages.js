import { useState } from 'react';
import { api } from '@/lib/api';
import { useApi } from './useApi';

// Длинный список с кнопкой «Показать ещё». Путь у компонента не меняется:
// для другого списка ставьте другой key
export function usePages(path) {
  const first = useApi(path);
  const [extra, setExtra] = useState({ rows: [], page: 1, isSending: false, error: '' });

  async function loadMore() {
    const page = extra.page + 1;
    setExtra((state) => ({ ...state, isSending: true, error: '' }));
    try {
      const { data } = await api('GET', `${path}${path.includes('?') ? '&' : '?'}page=${page}`);
      setExtra((state) => ({ rows: [...state.rows, ...data], page, isSending: false, error: '' }));
    } catch (error) {
      setExtra((state) => ({ ...state, isSending: false, error: error.message }));
    }
  }

  // Пока листали, список на сервере мог сдвинуться: одну и ту же строку дважды не показываем
  const rows = first.data && [
    ...new Map([...first.data, ...extra.rows].map((row) => [row._id, row])).values(),
  ];
  return {
    ...first,
    data: rows,
    more: {
      isVisible: Boolean(first.meta) && extra.page < first.meta.pages,
      isSending: extra.isSending,
      error: extra.error,
      load: loadMore,
    },
  };
}
