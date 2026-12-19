import { canSpeak } from './speech';

// Иностранный текст помечаем атрибутом lang: тогда программа чтения экрана
// произносит его правильно, а не по-русски

// Одна группа в скобках: split оставит найденное на нечётных местах.
// Слова вместе со знаками между ними: «I am, you are». Испанские вопрос и восклицание
// начинаются с ¿ и ¡: «¿Cómo te llamas?»
const LATIN = /([¿¡]*\p{Script=Latin}(?:[\p{Script=Latin}\d\s'’,.!?¿¡/-]*[\p{Script=Latin}'’.!?])?)/u;

// Язык, который учат в курсе. undefined — курс не про язык
export function getCourseLang(track) {
  return canSpeak(track) ? track : undefined;
}

// «have и has» → ['', 'have', ' и ', 'has', '']. Иностранное — на нечётных местах.
// Ищем латиницу, поэтому годится только русский текст: в узбекском латиницей написано всё
export function splitByLang(text, lang, contentLang) {
  return lang && contentLang === 'ru' ? text.split(LATIN) : [text];
}

// Плагин для Markdown: то же самое в тексте урока. Код не трогаем
export function markForeign(lang, contentLang) {
  function visit(node) {
    if (!node.children || node.tagName === 'code') {
      return;
    }
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text') {
        visit(child);
        return [child];
      }
      return splitByLang(child.value, lang, contentLang).flatMap((value, i) => {
        if (!value) {
          return [];
        }
        const text = { type: 'text', value };
        return i % 2
          ? [{ type: 'element', tagName: 'span', properties: { lang }, children: [text] }]
          : [text];
      });
    });
  }
  return visit;
}
