import { Fragment } from 'react';
import { splitByLang } from '@/lib/language';

// Русский текст, внутри которого бывают иностранные слова: «have и has»
export function ForeignText({ text, lang }) {
  return splitByLang(text, lang).map((part, i) =>
    i % 2 ? (
      <span key={i} lang={lang}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
