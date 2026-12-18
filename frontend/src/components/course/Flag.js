import styles from './Flag.module.css';

// Флаги нарисованы: в Windows эмодзи-флаги не показываются.
// Направление (track) → рисунок в поле 60 × 40
const FLAGS = {
  en: (
    <>
      <path d="M0 0h60v40H0z" fill="#21468b" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0l60 40M60 0L0 40" stroke="#ce1126" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#ce1126" strokeWidth="8" />
    </>
  ),
  es: (
    <>
      <path d="M0 0h60v40H0z" fill="#c60b1e" />
      <path d="M0 10h60v20H0z" fill="#ffc400" />
    </>
  ),
  fr: (
    <>
      <path d="M0 0h60v40H0z" fill="#fff" />
      <path d="M0 0h20v40H0z" fill="#0055a4" />
      <path d="M40 0h20v40H40z" fill="#ef4135" />
    </>
  ),
  de: (
    <>
      <path d="M0 0h60v40H0z" fill="#dd0000" />
      <path d="M0 0h60v13.3H0z" fill="#1a1a1a" />
      <path d="M0 26.7h60V40H0z" fill="#ffce00" />
    </>
  ),
  ru: (
    <>
      <path d="M0 0h60v40H0z" fill="#0039a6" />
      <path d="M0 0h60v13.3H0z" fill="#fff" />
      <path d="M0 26.7h60V40H0z" fill="#d52b1e" />
    </>
  ),
};

// Все языки по порядку: en, es, fr, de, ru
export const LANGUAGES = Object.keys(FLAGS);

export function hasFlag(track) {
  return track in FLAGS;
}

// Рядом всегда написан язык, поэтому программе чтения экрана флаг не нужен.
// size: small (на кнопке) или big (у заголовка)
export function Flag({ track, size = 'small' }) {
  return (
    <svg className={`${styles.flag} ${styles[size]}`} viewBox="0 0 60 40" aria-hidden="true">
      {FLAGS[track]}
    </svg>
  );
}
