import { useRef, useState } from 'react';

// Отправка изменения: пока ждём ответ, второе нажатие не сработает.
// run(work) возвращает true, если всё получилось
export function useAction() {
  const [state, setState] = useState({ isSending: false, error: null });
  const isBusy = useRef(false); // state обновится только к следующей отрисовке

  async function run(work) {
    if (isBusy.current) {
      return false;
    }
    isBusy.current = true;
    setState({ isSending: true, error: null });
    try {
      await work();
      setState({ isSending: false, error: null });
      return true;
    } catch (error) {
      setState({ isSending: false, error });
      return false;
    } finally {
      isBusy.current = false;
    }
  }

  return { ...state, run };
}
