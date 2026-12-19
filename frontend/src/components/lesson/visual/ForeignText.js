import { splitByLang } from '@/lib/language';
import { getContentLang } from '../ContentLanguage';

// Текст урока, внутри которого бывают иностранные слова: «have и has».
// Интерфейс может быть на другом языке, поэтому язык отмечаем у каждой части
export function ForeignText({ text, lang }) {
  return splitByLang(text, lang).map((part, i) => (
    <span key={i} lang={i % 2 ? lang : getContentLang(lang)}>
      {part}
    </span>
  ));
}
