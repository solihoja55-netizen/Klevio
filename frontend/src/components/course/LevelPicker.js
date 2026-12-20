import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { LEVELS } from '@/lib/levels';
import { BackLink } from './BackLink';
import { Flag, LANGUAGES } from './Flag';
import { LevelBars } from './LevelBars';
import styles from './LevelPicker.module.css';
import { StatusTag } from './StatusTag';

// Выбор языка и уровня
export function LevelPicker({ courses, back }) {
  const { ui } = useLocale();
  const t = ui.category;
  const tracks = LANGUAGES.filter((code) => courses.some((course) => course.track === code));

  // Язык хранится в адресе: ?track=es. Он не сбросится, если вернуться сюда со страницы курса
  const wanted = useSearchParams().get('track');
  const track = tracks.includes(wanted) ? wanted : tracks[0];

  return (
    <Section>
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
      {/* key: у другого языка выбор начинается заново */}
      <Levels
        key={track}
        title={t.tracks[track].title}
        courses={courses.filter((course) => course.track === track)}
      />
    </Section>
  );
}

// Вопрос задаёт Лампик, он же отвечает на выбор. Курс открывает кнопка «Продолжить»
function Levels({ title, courses }) {
  const { ui } = useLocale();
  const t = ui.category;
  const router = useRouter();
  const [chosen, setChosen] = useState(null);
  const [reply, setReply] = useState('');
  const hasOpen = courses.some(({ status }) => status === 'published');

  // Уровень «Скоро» выбрать нельзя: герой только объясняет почему
  function choose(course) {
    const isOpen = course.status === 'published';
    setChosen(isOpen ? course : null);
    if (isOpen) {
      setReply(course.level === LEVELS[0].code ? t.replies.start : t.replies.good);
    } else {
      setReply(t.replies.soon);
    }
  }

  return (
    <div className={styles.levels}>
      <div className={styles.ask}>
        <Character hero="bulb" state="talking" className={styles.helper} decorative />
        <div className={styles.bubble}>
          <h1 className={reply ? styles.small : undefined}>{title}</h1>
          <p role="status">{reply}</p>
        </div>
      </div>
      {!hasOpen && <p className={styles.hint}>{t.allSoon}</p>}
      <ul className={styles.list} aria-label={t.levels}>
        {LEVELS.map(({ code, hero }) => {
          const course = courses.find(({ level }) => level === code);
          return (
            course && (
              <li key={code}>
                <Level
                  course={course}
                  hero={hero}
                  isChosen={course === chosen}
                  onClick={() => choose(course)}
                />
              </li>
            )
          );
        })}
      </ul>
      <div className={styles.next}>
        <Button disabled={!chosen} onClick={() => router.push(`/courses/${chosen._id}`)}>
          {ui.course.continue}
        </Button>
      </div>
    </div>
  );
}

function Level({ course, hero, isChosen, onClick }) {
  const { ui } = useLocale();
  const { name, about } = ui.category.languageLevels[course.level];
  const isOpen = course.status === 'published';

  return (
    <button
      type="button"
      className={`${styles.level} ${isOpen ? '' : styles.soon}`}
      aria-pressed={isChosen}
      onClick={onClick}
    >
      <LevelBars level={course.level} />
      <span className={styles.text}>
        <strong>{name}</strong>
        <small>{about}</small>
      </span>
      {!isOpen && (
        <span className={styles.tag}>
          <StatusTag isOpen={false} />
        </span>
      )}
      <Character hero={hero} className={styles.hero} decorative />
    </button>
  );
}
