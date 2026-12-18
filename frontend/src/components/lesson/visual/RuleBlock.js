import { Character } from '@/components/character/Character';
import ru from '@/locales/ru.json';
import { Block } from './Block';
import { ForeignText } from './ForeignText';
import styles from './RuleBlock.module.css';

export function RuleBlock({ rule, note, lang }) {
  return (
    <Block number={1} title={ru.lesson.visual.rule}>
      <dl className={styles.rule}>
        {rule.map(({ left, right }, i) => (
          <div key={i} className={styles.row}>
            <dt>
              <ForeignText text={left} lang={lang} />
            </dt>
            <dd>
              <ForeignText text={right} lang={lang} />
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.note}>
        <Character hero="bulb" className={styles.hero} decorative />
        <p>
          <ForeignText text={note} lang={lang} />
        </p>
      </div>
    </Block>
  );
}
