import { useEffect, useId, useState } from 'react';
import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { makeConsolePage, makeHtmlPage } from './codePage';
import styles from './CodeWindow.module.css';

const PAGES = { html: makeHtmlPage, js: makeConsolePage };
const TYPING_PAUSE = 350; // мс: иначе страница мигала бы на каждой букве

// Окно с кодом: слева код, который можно менять, справа результат.
// Python, SQL и другие языки браузер не запускает: у них рядом готовый результат из урока (output)
export function CodeWindow({ number, figure: { language, file, code, output } }) {
  const { ui } = useLocale();
  const t = ui.lesson.code;
  const id = useId();
  const makePage = PAGES[language];
  const hasResult = Boolean(makePage || output);
  const [draft, setDraft] = useState(code);
  const [run, setRun] = useState({ code, count: 0 });
  // Разметка обновляется сама. Скрипт ждёт кнопку: недописанный цикл мог бы подвесить страницу
  const isAutomatic = language === 'html' && !/<script/i.test(draft);

  useEffect(() => {
    if (!isAutomatic) {
      return undefined;
    }
    const timer = setTimeout(() => setRun((last) => ({ ...last, code: draft })), TYPING_PAUSE);
    return () => clearTimeout(timer);
  }, [draft, isAutomatic]);

  function start(next) {
    setDraft(next);
    setRun((last) => ({ code: next, count: last.count + 1 }));
  }

  return (
    <Block number={number} title={t.title}>
      <div className={`${styles.window} ${hasResult ? '' : styles.alone}`} dir="ltr">
        <div className={styles.editor}>
          <div className={styles.head}>
            {makePage ? <label htmlFor={id}>{file}</label> : <span>{file}</span>}
            {makePage && (
              <>
                <button type="button" onClick={() => start(code)}>
                  {t.reset}
                </button>
                <button type="button" className={styles.run} onClick={() => start(draft)}>
                  {t.run}
                </button>
              </>
            )}
          </div>
          {makePage ? (
            <textarea
              id={id}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
          ) : (
            <pre tabIndex={0}>{code}</pre>
          )}
        </div>
        {hasResult && (
          <div className={styles.result}>
            <div className={styles.head}>{t.result}</div>
            {makePage ? (
              // key: кнопка запускает заново и тот же самый код.
              // sandbox без allow-same-origin: код не видит нашу страницу, куки и localStorage
              <iframe
                key={run.count}
                title={t.result}
                sandbox="allow-scripts allow-forms"
                srcDoc={makePage(run.code)}
              />
            ) : (
              <pre tabIndex={0}>{output}</pre>
            )}
          </div>
        )}
      </div>
    </Block>
  );
}
