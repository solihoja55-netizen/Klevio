import { useEffect, useMemo, useState } from 'react';
import { getResult, replay } from '@/lib/chess/rules';
import { readSaved, save } from '@/lib/chess/saved';

const BOT_DELAY_MS = 400;
const TICK_MS = 250;
const DEFAULTS = { bot: 0, side: 'w', minutes: 0 };

// Партия. mode: bot (с компьютером) или friend (вдвоём).
// game: null, пока не нажали «Играть», иначе { me, moves, clock, stopped }:
//   me — цвет ученика, moves — все ходы,
//   clock — сколько осталось { w, b } в миллисекундах, null — играют без часов,
//   stopped — кто сдался или не уложился во время
export function useChessGame(userId, mode) {
  const [{ settings, game }, setState] = useState(
    () => readSaved(userId, mode) ?? { settings: DEFAULTS, game: null },
  );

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
    const worker = new Worker(new URL('../lib/chess/botWorker.js', import.meta.url));
    worker.onmessage = ({ data: move }) => changeGame((now) => ({ moves: [...now.moves, move] }));
    // Слабый соперник отвечает мгновенно. Небольшая пауза, чтобы ученик успел увидеть свой ход
    const timer = setTimeout(() => worker.postMessage({ fen: chess.fen(), bot }), BOT_DELAY_MS);
    return () => {
      clearTimeout(timer);
      worker.terminate();
    };
  }, [isThinking, chess, bot]);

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
    setState({ settings, game: { me: getMyColor(), moves: [], clock, stopped: null } });
  }

  // Сколько ходов останется, если вернуть. С компьютером возвращаем и его ход, и свой
  const undoTo = isPlaying ? moves.length - (mode === 'friend' || isThinking ? 1 : 2) : -1;
  // Первый ход компьютера за белых вернуть нельзя: своих ходов ещё не было
  const canUndo = isPlaying && undoTo >= (game.me === 'b' ? 1 : 0);

  return {
    settings,
    game,
    chess,
    result,
    isThinking,
    canMove: isPlaying && !isThinking,
    canUndo,
    changeSettings,
    start,
    move: (move) => changeGame((now) => ({ moves: [...now.moves, move] })),
    undo: () => changeGame((now) => ({ moves: now.moves.slice(0, undoTo) })),
    resign: () =>
      changeGame(() => ({ stopped: { reason: 'resign', loser: mode === 'friend' ? turn : game.me } })),
    close: () => setState({ settings, game: null }),
  };
}
