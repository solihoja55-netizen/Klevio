import { BOTS, findMove } from './bot';

// Отдельный поток браузера: пока компьютер думает, страница не замирает.
// bot не передали — это подсказка ученику.
// askedAt — когда попросили ход: на слабом телефоне сам поток запускается долго
self.onmessage = ({ data: { moves, bot, askedAt } }) => {
  self.postMessage(findMove(moves, BOTS[bot], Date.now() - askedAt));
};
