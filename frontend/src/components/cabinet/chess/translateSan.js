// Nf3 → Кf3: в русской записи у фигур свои буквы
export function translateSan(san, { ui }) {
  const { letters } = ui.cabinet.chessRoom;
  return san.replace(/[KQRBN]/g, (letter) => letters[letter]);
}
