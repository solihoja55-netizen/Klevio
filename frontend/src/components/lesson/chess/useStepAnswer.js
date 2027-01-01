import { useState } from 'react';
import { api } from '@/lib/api';

// Отправляет ответ на шаг. path — move или answer.
// sent — что проверяет сервер сейчас, response — его последний ответ, error — ответ не пришёл:
// тогда retry отправит то же ещё раз, дважды сервер его не засчитает
export function useStepAnswer({ lessonId, number, path, onDone, onLost }) {
  const [sent, setSent] = useState(null);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  async function send(body, onAnswer) {
    setError(null);
    setSent({ body, onAnswer });
    try {
      const { data } = await api('POST', `/lessons/${lessonId}/steps/${path}`, { step: number, ...body });
      setSent(null);
      setResponse(data);
      if (data.status === 'solved' && !data.next.step) {
        onDone();
      }
      onAnswer?.(data);
    } catch (failure) {
      if (failure.code === 'CHESS_STEP_CHANGED') {
        onLost(failure);
        return;
      }
      setError(failure);
    }
  }

  return {
    send,
    retry: () => send(sent.body, sent.onAnswer),
    response,
    error,
    isSending: Boolean(sent) && !error,
    isBlocked: Boolean(sent),
  };
}
