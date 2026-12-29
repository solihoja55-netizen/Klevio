import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import { withCourse } from '@/lib/safePath';
import { getCategoryHero } from './categoryHeroes';
import levelStyles from './LevelPicker.module.css';
import styles from './StartPicker.module.css';

// «С какого класса начать?» — выбор первого урока, похож на выбор уровня языка.
// course — курс вместе с уроками. onStart(номер урока) начинает курс.
// Гость выбирать может, но вместо начала видит просьбу войти
export function StartPicker({ course, isGuest = false, isSending = false, error, onStart }) {
  const { ui, fill, getName, getErrorText } = useLocale();
  const t = ui.course.startPoint;
  const [chosen, setChosen] = useState(null); // номер урока

  return (
    <section className={styles.picker}>
      <div className={levelStyles.ask}>
        <Character
          hero={getCategoryHero(course.category?.slug)}
          state="talking"
          className={levelStyles.helper}
          decorative
        />
        <div className={levelStyles.bubble}>
          <h2 className={styles.title}>{t.title}</h2>
        </div>
      </div>
      <ul className={levelStyles.list} aria-label={t.title}>
        {course.startPoints.map(({ label, lesson }) => (
          <li key={lesson}>
            <button
              type="button"
              className={`${levelStyles.level} ${styles.point}`}
              aria-pressed={lesson === chosen}
              disabled={isSending}
              onClick={() => setChosen(lesson)}
            >
              <span className={levelStyles.text}>
                <strong>
                  <bdi>{getName(label)}</bdi>
                </strong>
                <small>
                  {fill(t.from, { number: lesson, title: course.lessons[lesson - 1].title })}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.hint}>{t.hint}</p>
      {isGuest ? (
        <div role="status">
          {chosen && (
            <>
              <p className={styles.guest}>{t.guest}</p>
              <div className={styles.buttons}>
                <Button href={withCourse('/register', course._id, chosen)}>{ui.header.register}</Button>
                <Button href={withCourse('/login', course._id, chosen)} variant="plain">
                  {ui.header.login}
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <Button onClick={() => onStart(chosen)} disabled={!chosen || isSending}>
            {isSending ? ui.course.starting : ui.course.start}
          </Button>
          <SlowNote isWaiting={isSending} />
          {error && (
            <p className={styles.problem} role="alert">
              {getErrorText(error)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
