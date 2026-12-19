import { useLocale } from '@/context/LocaleContext';
import styles from './ContentLanguage.module.css';

// Уроки написаны на русском, а курс русского языка — на узбекском
export function getContentLang(track) {
  return track === 'ru' ? 'uz' : 'ru';
}

// «Объяснения на русском», если интерфейс на другом языке
export function ContentLanguage({ track }) {
  const { ui, code } = useLocale();
  const lang = getContentLang(track);
  return lang !== code && <p className={styles.note}>{ui.lesson.explanations[lang]}</p>;
}
