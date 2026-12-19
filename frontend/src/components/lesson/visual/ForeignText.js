import { splitByLang } from '@/lib/language';

// Текст урока, внутри которого бывают иностранные слова: «have и has».
// Интерфейс может быть на другом языке, поэтому язык отмечаем у каждой части
export function ForeignText({ text, lang, contentLang }) {
  return splitByLang(text, lang, contentLang).map((part, i) => (
    <span key={i} lang={i % 2 ? lang : contentLang}>
      {part}
    </span>
  ));
}
