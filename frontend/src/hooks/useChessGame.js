import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { getResult, replay } from '@/lib/chess/rules';
import { readSaved, save } from '@/lib/chess/saved';

const BOT_DELAY_MS = 400;
const TICK_MS = 250;
export const MAX_HINTS = 3;
const DEFAULTS = { bot: 0, side: 'w', minutes: 0 };

// Считает ход в отдельном потоке браузера, страница при этом не замирает.
// Возвращает функцию, которая всё отменяет
function think(message, onMove) {
  const worker = new Worker(new URL('../lib/chess/botWorker.js', import.meta.url));
  worker.onmessage = ({ data }) => {
    worker.terminate();
    onMove(data);
  };
  worker.postMessage({ ...message, askedAt: Date.now() });
  return () => worker.terminate();
}

// Партия. mode: bot (с компьютером) или friend (вдвоём).
// game: null, пока не нажали «Играть», иначе { id, me, moves, clock, stopped, hintsUsed, hint, saved }:
//   me — цвет ученика, moves — все ходы,
//   clock — сколько осталось { w, b } в миллисекундах, null — играют без часов,
//   stopped — кто сдался или не уложился во время,
//   hint — { at, from, to }, подсказка для позиции после хода at,
//   saved — ответ сервера, когда партия с компьютером сохранена
export function useChessGame(userId, mode, onSaved) {
  const [{ settings, game }, setState] = useState(
    () => readSaved(userId, mode) ?? { settings: DEFAULTS, game: null },
  );
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => save(userId, mode, { settings, game }), [userId, mode, settings, game]);

  // Часы меняют game четыре раза в секунду, а позиция зависит только от ходов
  const moves = game?.moves;
  const chess = useMemo(() => replay(moves ?? []), [moves]);
  const result = game && getResult(chess, game.stopped);
  const turn = chess.turn();
  const isPlaying = Boolean(game) && !result;
  const isThinking = isPlaying && mode === 'bot' && turn !== game.me;

  function changeGame(change) {
    setState((state) => ({ ...state, game: state.game && { ...state.game, ...change(state.game) } }));
  }

  // Ход компьютера. Если уйти со страницы, сдаться или вернуть ход, он не состоится
  const { bot } = settings;
  useEffect(() => {
    if (!isThinking) {
      return undefined;
    }
    // Слабый соперник отвечает мгновенно. Небольшая пауза, чтобы ученик успел увидеть свой ход.
    // Думать он начинает сразу, поэтому сильный из-за паузы дольше не ждёт
    const startedAt = Date.now();
    let timer = null;
    const cancel = think({ moves, bot }, (move) => {
      const pause = Math.max(0, startedAt + BOT_DELAY_MS - Date.now());
      timer = setTimeout(() => changeGame((now) => ({ moves: [...now.moves, move] })), pause);
    });
    return () => {
      clearTimeout(timer);
      cancel();
    };
  }, [isThinking, moves, bot]);

  // Часы идут после первых двух ходов и только когда партия на экране
  const isTicking = isPlaying && Boolean(game.clock) && moves.length > 1;
  useEffect(() => {
    if (!isTicking) {
      return undefined;
    }
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const passed = now - last;
      last = now;
      changeGame(({ clock }) => {
        const left = Math.max(0, clock[turn] - passed);
        return {
          clock: { ...clock, [turn]: left },
          stopped: left === 0 ? { reason: 'time', loser: turn } : null,
        };
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isTicking, turn]);

  // Подсказка. Её отменяет любой ход: она относилась к прошлой позиции
  const cancelHint = useRef(() => {});
  useEffect(
    () => () => {
      cancelHint.current();
      setIsHintLoading(false);
    },
    [moves],
  );

  function askHint() {
    setIsHintLoading(true);
    cancelHint.current = think({ moves }, ({ from, to }) => {
      setIsHintLoading(false);
      changeGame((now) => ({ hint: { at: now.moves.length, from, to }, hintsUsed: now.hintsUsed + 1 }));
    });
  }

  // Законченную партию с компьютером отправляем на сервер: он сам проверит ходы и даст награду.
  // id один на всю партию, поэтому повтор второй раз её не запишет
  const isOver = mode === 'bot' && Boolean(result) && moves.length > 0 && !game.saved;
  const isSending = useRef(false);
  const latestSaved = useRef(onSaved);
  latestSaved.current = onSaved;
  const saveGame = useCallback(async () => {
    if (isSending.current) {
      return;
    }
    isSending.current = true;
    setSaveError(null);
    const { id, me, stopped } = game;
    try {
      const { data } = await api('POST', '/chess/games', {
        gameId: id,
        level: bot + 1,
        color: me,
        moves: moves.map(({ from, to, promotion }) => `${from}${to}${promotion ?? ''}`),
        stopped: stopped ?? null,
      });
      setState((state) =>
        state.game?.id === id ? { ...state, game: { ...state.game, saved: { diamonds: data.diamonds } } } : state,
      );
      latestSaved.current?.(data);
    } catch (error) {
      setSaveError(error);
    } finally {
      isSending.current = false;
    }
  }, [game, moves, bot]);
  useEffect(() => {
    if (isOver) {
      saveGame();
    }
  }, [isOver]);

  function changeSettings(change) {
    setState((state) => ({ ...state, settings: { ...state.settings, ...change } }));
  }

  function getMyColor() {
    if (mode === 'friend') {
      return 'w';
    }
    if (settings.side === 'random') {
      return Math.random() < 0.5 ? 'w' : 'b';
    }
    return settings.side;
  }

  function start() {
    const time = settings.minutes * 60_000;
    const clock = time > 0 ? { w: time, b: time } : null;
    setState({
      settings,
      game: { id: crypto.randomUUID(), me: getMyColor(), moves: [], clock, stopped: null, hintsUsed: 0, hint: null },
    });
  }

  function close() {
    setSaveError(null);
    setState({ settings, game: null });
  }

  // Сколько ходов останется, если вернуть. С компьютером возвращаем и его ход, и свой
  const undoTo = isPlaying ? moves.length - (mode === 'friend' || isThinking ? 1 : 2) : -1;
  // Первый ход компьютера за белых вернуть нельзя: своих ходов ещё не было
  const canUndo = isPlaying && undoTo >= (game.me === 'b' ? 1 : 0);
  const hint = game?.hint?.at === moves?.length && isPlaying ? game.hint : null;
  const hintsLeft = MAX_HINTS - (game?.hintsUsed ?? 0);

  return {
    settings,
    game,
    chess,
    result,
    isThinking,
    canMove: isPlaying && !isThinking,
    canUndo,
    hint,
    hintsLeft,
    canHint: isPlaying && !isThinking && !hint && !isHintLoading && hintsLeft > 0,
    isHintLoading,
    askHint,
    saveError,
    saveGame,
    changeSettings,
    start,
    move: (move) => changeGame((now) => ({ moves: [...now.moves, move] })),
    undo: () => changeGame((now) => ({ moves: now.moves.slice(0, undoTo), hint: null })),
    resign: () =>
      changeGame(() => ({ stopped: { reason: 'resign', loser: mode === 'friend' ? turn : game.me } })),
    close,
  };
}
