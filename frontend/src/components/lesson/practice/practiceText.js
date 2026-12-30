// Собирает текст задачи: сервер присылает ключи словаря, числа и формулы

// Эти единицы пишут вплотную к числу: 45°, 20%. Перед остальными неразрывный пробел
const TIGHT = ['degree', 'percent'];

// «0.5 {km}» → «0,5 км»: единицы на языке сайта и привычный знак дробной части
export function showMath(text, { ui, formatNumber }) {
  const separator = formatNumber(0.5).includes(',') ? ',' : '.';
  return text
    .replace(/\s*\{(\w+)\}/g, (all, unit) => showUnit(unit, ui))
    .replace(/(\d)\.(?=\d)/g, `$1${separator}`);
}

export function showUnit(unit, ui) {
  if (!unit) {
    return '';
  }
  return `${TIGHT.includes(unit) ? '' : '\u00a0'}${ui.practice.units[unit]}`;
}

// Что сделать: «Решите уравнение…», «Разделите число 60 в отношении 2 : 3…»
export function getAskText({ ask, params }, { ui, fill }) {
  const values = params?.unit ? { ...params, unit: ui.practice.units[params.unit] } : params;
  return fill(ui.practice.ask[ask], values ?? {});
}
