// Что нужно сделать: «Пройти уроки: 10» или «Пройти целый языковой курс: Знаю несколько простых слов»
export function getTitle({ kind, level, target }, { ui, fill, formatNumber }) {
  const text = ui.achievements.texts[kind];
  return level
    ? fill(text, { level: ui.category.languageLevels[level].name })
    : fill(text, { count: formatNumber(target) });
}
