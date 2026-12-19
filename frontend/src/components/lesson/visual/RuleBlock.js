import { Character } from '@/components/character/Character';
import { useLocale } from '@/context/LocaleContext';
import { Block } from './Block';
import { ForeignText } from './ForeignText';
import styles from './RuleBlock.module.css';

export function RuleBlock({ rule, note, lang, contentLang }) {
  const { ui } = useLocale();
  return (
    <Block number={1} title={ui.lesson.visual.rule}>
      <dl className={styles.rule}>
        {rule.map(({ left, right }, i) => (
          <div key={i} className={styles.row}>
            <dt dir="auto">
              <ForeignText text={left} lang={lang} contentLang={contentLang} />
            </dt>
            <dd dir="auto">
              <ForeignText text={right} lang={lang} contentLang={contentLang} />
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.note}>
        <Character hero="bulb" className={styles.hero} decorative />
        <p dir="auto">
          <ForeignText text={note} lang={lang} contentLang={contentLang} />
        </p>
      </div>
    </Block>
  );
}
