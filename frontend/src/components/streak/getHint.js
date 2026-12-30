// Что делать сегодня: день засчитан, пора продлить серию или начать новую.
// t — раздел streak словаря
export function getHint({ current, isTodayDone }, t) {
  if (isTodayDone) {
    return t.doneToday;
  }
  return current > 0 ? t.goOn : t.start;
}
