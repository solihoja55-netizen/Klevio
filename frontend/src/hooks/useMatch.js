import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

const LOST_MS = 4000; // столько нет ответа — пишем, что связи нет
const MOVE_RETRY_MS = 2000;
const QUIET_MS = 2 * 60 * 1000;
const STOP_MS = 10 * 60 * 1000; // столько после партии ждём, что соперник позовёт на реванш

// Через сколько спросить сервер снова. null — больше не спрашивать.
// quiet — сколько уже ничего не меняется: в партии без часов ждать хода можно весь день
function getDelay({ status, clocks }, quiet) {
  if (document.visibilityState === 'hidden') {
    return 15_000;
  }
  if (status === 'finished') {
    return quiet > STOP_MS ? null : 3000;
  }
  if (clocks) {
    return 1000;
  }
  return quiet > QUIET_MS ? 5000 : 2000;
}

// Партия с другом. Раз в 1–2 секунды спрашиваем сервер, что изменилось. Всё хранится у него,
// поэтому после обрыва связи или перезагрузки страницы партия продолжается с того же места.
//   match — последний ответ сервера, pending — свой ход, который он ещё не подтвердил,
//   error — партию открыть нельзя, actionError — не получилось последнее действие,
//   isLost — сервер не отвечает, isSending — ждём ответа на кнопку
export function useMatch(code) {
  const path = `/chess/matches/${code}`;
  const [match, setMatch] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [isLost, setIsLost] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(null); // то же, что match, но видно сразу и внутри таймеров
  const changedAt = useRef(0);
  const isClosed = useRef(false);

  // Ответы могут прийти не по порядку: старый не должен вернуть доску назад
  function receive(data) {
    const old = latest.current;
    if (isClosed.current || (old && data.version < old.version)) {
      return;
    }
    if (data.isSame) {
      latest.current = { ...old, ...data };
    } else {
      latest.current = { ...data, receivedAt: Date.now() };
      if (data.version !== old?.version) {
        changedAt.current = Date.now();
      }
      setPending((move) => (move && data.moves?.length > move.played ? null : move));
    }
    setMatch(latest.current);
    setIsLost(false);
  }

  useEffect(() => {
    isClosed.current = false;
    let timer = null;
    let isBusy = false;
    let isStopped = false;

    async function poll() {
      if (isBusy || isStopped) {
        return;
      }
      isBusy = true;
      clearTimeout(timer);
      const lost = setTimeout(() => setIsLost(true), LOST_MS);
      let delay = null;
      try {
        const { data } = await api('GET', `${path}?version=${latest.current?.version ?? 0}`);
        if (isStopped) {
          return;
        }
        receive(data);
        delay = getDelay(latest.current, Date.now() - changedAt.current);
      } catch (failure) {
        if (isStopped) {
          return;
        }
        if (failure.isUnavailable || failure.code === 'TOO_MANY_REQUESTS') {
          setIsLost(true);
          delay = 15_000;
        } else {
          setError(failure); // партию отменили, срок вышел или она чужая: ждать нечего
        }
      } finally {
        clearTimeout(lost);
        isBusy = false;
      }
      if (delay !== null) {
        timer = setTimeout(poll, delay);
      }
    }

    // Вернулись на вкладку: сразу смотрим, не сходил ли соперник
    function handleVisible() {
      if (document.visibilityState === 'visible') {
        poll();
      }
    }

    poll();
    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('online', poll);
    return () => {
      isStopped = true;
      isClosed.current = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('online', poll);
    };
  }, [path, attempt]);

  async function send(name, body) {
    setActionError(null);
    setIsSending(true);
    try {
      const { data } = await api('POST', `${path}/${name}`, body);
      receive(data);
    } catch (failure) {
      setActionError(failure);
    } finally {
      setIsSending(false);
    }
  }

  // Ход показываем сразу. Если ответа нет, отправляем его снова: сервер знает номер хода
  // и второй раз тот же ход не сделает
  async function move(step) {
    const played = latest.current.moves.length;
    setActionError(null);
    setPending({ ...step, played });
    while (!isClosed.current) {
      try {
        const { data } = await api('POST', `${path}/move`, { played, ...step });
        receive(data);
        setPending(null);
        return;
      } catch (failure) {
        if (!failure.isUnavailable && failure.code !== 'TRY_AGAIN') {
          setPending(null);
          setActionError(failure);
          return;
        }
        setIsLost(failure.isUnavailable);
        await new Promise((resolve) => setTimeout(resolve, MOVE_RETRY_MS));
      }
    }
  }

  return {
    match,
    pending,
    error,
    actionError,
    isLost,
    isSending,
    move,
    accept: () => send('accept'),
    act: (action) => send('action', { action }),
    reload: () => {
      setError(null);
      setAttempt((count) => count + 1);
    },
  };
}
