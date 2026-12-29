import { Diamond } from '@/components/ui/Diamond';
import { LockIcon } from '@/components/ui/LockIcon';
import { useLocale } from '@/context/LocaleContext';
import { splitSections } from '@/lib/sections';
import styles from './FirstLessons.module.css';
import { LessonSections } from './LessonSections';

const SHOWN = 5;

// С чего начинается курс, а если он разделён по классам — все его разделы.
// Открывают уроки уже в кабинете. progress — если курс начат
export function FirstLessons({ course, progress }) {
  const { ui } = useLocale();
  const t = ui.course;
  const { lessons } = course;
  const sections = splitSections(course);

  return (
    <div>
      {sections.length > 0 ? (
        <h2 className={styles.heading}>{t.sections.all}</h2>
      ) : (
        <h2>{t.lessons}</h2>
      )}
      {lessons.length === 0 ? (
        <p className={styles.soft}>{t.lessonsSoon}</p>
      ) : (
        <>
          {sections.length > 0 ? (
            <LessonSections sections={sections} progress={progress}>
              {(section) => (
                <LessonList
                  lessons={section.lessons}
                  first={section.first}
                  shown={section.lessons.length}
                />
              )}
            </LessonSections>
          ) : (
            <LessonList lessons={lessons} />
          )}
          <p className={styles.soft}>
            {t.reward} <Diamond />
            <span className="visually-hidden">{ui.header.diamonds}</span>
          </p>
        </>
      )}
    </div>
  );
}

// Первые уроки и сколько их ещё. isLocked: раздел пока закрыт, у уроков стоит замок.
// first — номер первого урока, shown — сколько уроков показать
export function LessonList({ lessons, isLocked = false, first = 1, shown = SHOWN }) {
  const { ui, fill, plural } = useLocale();
  const t = ui.course;
  const rest = lessons.length - shown;

  return (
    <>
      {isLocked && <p className={styles.soft}>{t.path.locked}</p>}
      <ol
        className={`${styles.list} ${isLocked ? styles.locked : ''}`}
        start={first}
        style={{ '--before': first - 1 }}
      >
        {lessons.slice(0, shown).map(({ _id, title }) => (
          <li key={_id}>
            <span className={styles.name}>{title}</span>
            {isLocked && <LockIcon className={styles.lock} />}
          </li>
        ))}
      </ol>
      {rest > 0 && <p className={styles.soft}>{fill(t.more, { lessons: plural(rest, t.lessonCount) })}</p>}
    </>
  );
}
