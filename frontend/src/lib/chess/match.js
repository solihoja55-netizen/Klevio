// Контроль времени партии с другом, ключи как на сервере (MATCH_TIMES в config/chess.js)
export const MATCH_TIMES = ['none', '10', '5', '3+2'];

export function getTimeName(time, ui) {
  const { minutes } = ui.cabinet.chessRoom;
  return { none: minutes[0], 10: minutes[10], 5: minutes[5], '3+2': ui.chess.match.fast }[time];
}

export function getMatchPath(code) {
  return `/learn/chess/play/${code}`;
}

// e7e8q → { from: 'e7', to: 'e8', promotion: 'q' }
export function parseMove(move) {
  return { from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] };
}

// Сколько осталось у этой стороны. receivedAt — когда пришёл ответ сервера.
// Время считает сервер, а страница только показывает, как оно идёт между ответами
export function getTimeLeft({ clocks, clockStartsIn, moves, receivedAt }, color, now) {
  const turn = moves.length % 2 === 0 ? 'w' : 'b';
  if (clockStartsIn === null || color !== turn) {
    return clocks[color];
  }
  return Math.max(0, clocks[color] - Math.max(0, now - receivedAt - clockStartsIn));
}
