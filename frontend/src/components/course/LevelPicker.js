import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Section } from '@/components/ui/Section';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { BackLink } from './BackLink';
import { Flag, hasFlag } from './Flag';
import styles from './LevelPicker.module.css';
import { StatusTag } from './StatusTag';

const t = ru.category;
const TRACKS = ['en', 'es', 'fr', 'de', 'ru', 'chess'];

// Выбор языка и лестница уровней. У шахмат направление одно, поэтому выбирать нечего
export function LevelPicker({ courses, back }) {
  const tracks = TRACKS.filter((code) => courses.some((course) => course.track === code));

  // Язык хранится в адресе: ?track=es. Он не сбросится, если вернуться сюда со страницы курса
  const wanted = useSearchParams().get('track');
  const track = tracks.includes(wanted) ? wanted : tracks[0];
  const levels = courses
    .filter((course) => course.track === track)
    .sort((a, b) => a.level.localeCompare(b.level)); // A0, A1, A2, B1, B2, C1

  return (
    <Section tone="primary">
      <BackLink {...back} />
      {tracks.length > 1 && (
        <div className={styles.tracks} role="group" aria-label={t.languages}>
          {tracks.map((code) => (
            <button
              key={code}
              type="button"
              className={styles.track}
              aria-pressed={code === track}
              onClick={() => window.history.replaceState(null, '', `?track=${code}`)}
            >
              <Flag track={code} />
              {t.tracks[code].name}
            </button>
          ))}
        </div>
      )}
      <div className={styles.title}>
        {hasFlag(track) && <Flag track={track} size="big" />}
        <h1>{t.tracks[track].title}</h1>
      </div>
      {/* key: у другого языка подсказка под лестницей начинается заново */}
      <Ladder key={track} levels={levels} />
    </Section>
  );
}

function Ladder({ levels }) {
  const [closedLevel, setClosedLevel] = useState(null);
  const hasOpen = levels.some(({ status }) => status === 'published');
  const hint = hasOpen ? t.chooseLevel : t.allSoon;

  return (
    <>
      <ol className={styles.ladder} aria-label={t.levels}>
        {levels.map((course, i) => (
          // --step: номер ступени, от него зависят её высота и ширина
          <li key={course._id} style={{ '--step': i }}>
            <Step course={course} onClosedClick={() => setClosedLevel(course.level)} />
          </li>
        ))}
      </ol>
      <p className={styles.hint} aria-live="polite">
        {closedLevel ? fill(t.levelSoon, { level: closedLevel }) : hint}
      </p>
    </>
  );
}

// Открытый уровень — ссылка. Уровень «Скоро» — кнопка: страницу не открывает, а показывает пояснение
function Step({ course, onClosedClick }) {
  const isOpen = course.status === 'published';
  const texts = course.track === 'chess' ? t.chessLevels : t.languageLevels;

  const content = (
    <>
      <strong className={styles.level}>{course.level}</strong>
      <span className={styles.about}>{texts[course.level]}</span>
      <StatusTag isOpen={isOpen} />
    </>
  );

  if (isOpen) {
    return (
      <Link href={`/courses/${course._id}`} className={`${styles.step} ${styles.open}`}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={styles.step} onClick={onClosedClick}>
      {content}
    </button>
  );
}
