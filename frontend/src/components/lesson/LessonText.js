import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLocale } from '@/context/LocaleContext';
import { markForeign } from '@/lib/language';
import styles from './LessonText.module.css';

// Ссылки и картинки только https. Ссылка с # ведёт к сноске на этой же странице
function keepSafeUrl(url) {
  return /^(https:\/\/|#)/i.test(url) ? url : '';
}

// Картинка с подписью. Внутри абзаца браузер не разрешает figure, поэтому здесь span
export function Figure({ src, caption }) {
  return (
    <span className={styles.figure}>
      <img src={src} alt={caption} loading="lazy" />
      {caption && (
        <span className={styles.caption} aria-hidden="true">
          {caption}
        </span>
      )}
    </span>
  );
}

// Заголовок страницы h1 — название урока, поэтому заголовки текста на уровень ниже
const COMPONENTS = {
  h1: ({ children }) => <h2>{children}</h2>,
  h2: ({ children }) => <h3>{children}</h3>,
  h3: ({ children }) => <h4>{children}</h4>,
  a: ({ href, children }) => {
    if (!href) {
      return children;
    }
    return href.startsWith('#') ? (
      <a href={href}>{children}</a>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => (src ? <Figure src={src} caption={alt} /> : alt),
  // tabIndex: широкую таблицу или код можно прокрутить с клавиатуры
  pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
  table: ({ children }) => (
    <div className={styles.table} tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
};

// skipHtml: HTML из текста не выводим совсем.
// lang: иностранные слова в тексте пометить этим языком. contentLang: язык самого текста
export function LessonText({ text, lang, contentLang }) {
  const { ui } = useLocale();
  return (
    <div className={styles.text}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={lang ? [[markForeign, lang, contentLang]] : []}
        remarkRehypeOptions={{ footnoteLabel: ui.lesson.footnotes }}
        components={COMPONENTS}
        urlTransform={keepSafeUrl}
        skipHtml
      >
        {text}
      </Markdown>
    </div>
  );
}
