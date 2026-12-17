const rules = new Intl.PluralRules('ru');

// Подставляет значения: fill('{count} курсов', { count: 5 }) → «5 курсов»
export function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
}

// Выбирает форму слова: 1 курс, 2 курса, 5 курсов. forms: { one, few, many }
export function plural(count, forms) {
  return fill(forms[rules.select(count)], { count });
}
