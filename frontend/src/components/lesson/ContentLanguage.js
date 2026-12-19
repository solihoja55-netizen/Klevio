import { useLocale } from '@/context/LocaleContext';
import styles from './ContentLanguage.module.css';

// На каком языке текст урока. contentLocale — язык перевода, null — перевода нет.
// Уроки написаны на русском, а курс русского языка — на узбекском
export function getContentLang({ track, contentLocale }) {
  return contentLocale ?? (track === 'ru' ? 'uz' : 'ru');
}

// «Объяснения на русском», если интерфейс на другом языке, а перевода урока нет
export function ContentLanguage({ lang }) {
  const { ui, code } = useLocale();
  return lang !== code && <p className={styles.note}>{ui.lesson.explanations[lang]}</p>;
}
