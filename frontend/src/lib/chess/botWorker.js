import { BOTS, findMove } from './bot';

// Отдельный поток браузера: пока компьютер думает, страница не замирает
self.onmessage = ({ data: { fen, bot } }) => {
  self.postMessage(findMove(fen, BOTS[bot]));
};
