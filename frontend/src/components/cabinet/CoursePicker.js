import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Flag, hasFlag } from '@/components/course/Flag';
import { StatusTag } from '@/components/course/StatusTag';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useApi } from '@/hooks/useApi';
import { isChess } from '@/lib/chess/isChess';
import { plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './CoursePicker.module.css';

const t = ru.cabinet.courses;

// Выбор нового курса, не выходя из кабинета: раздел, потом курс.
// onPick(course) начинает курс и может бросить ошибку
export function CoursePicker({ onPick, isStarting }) {
  const { data, error, reload } = useApi('/categories');
  const [category, setCategory] = useState(null);

  if (category) {
    return (
      <>
        <button type="button" className={styles.back} onClick={() => setCategory(null)}>
          ← {ru.category.back}
        </button>
        <h3 className={styles.title}>{category.name}</h3>
        <CategoryCourses category={category} onPick={onPick} isStarting={isStarting} />
      </>
    );
  }
  if (error) {
    return <ErrorState text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  if (data.length === 0) {
    return <EmptyState title={ru.catalog.empty} text={ru.catalog.emptyText} />;
  }
  return (
    <div className={styles.cards}>
      {data.map((item) => {
        const hero = getCategoryHero(item.slug);
        return (
          <button
            key={item._id}
            type="button"
            className={styles.card}
            style={HERO_THEMES[hero]}
            onClick={() => setCategory(item)}
          >
            <strong>{item.name}</strong>
            <span>{plural(item.courseCount, ru.courseCount)}</span>
            <Character hero={hero} className={styles.hero} decorative />
          </button>
        );
      })}
    </div>
  );
}

function CategoryCourses({ category, onPick, isStarting }) {
  const path = `/courses?category=${encodeURIComponent(category.slug)}&limit=50`;
  const { data, error, reload } = useApi(path);
  const [track, setTrack] = useState(null);
  const [message, setMessage] = useState('');

  if (error) {
    return <ErrorState text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  if (data.length === 0) {
    return <EmptyState title={ru.category.empty} text={ru.category.emptyText} />;
  }

  // У языков сначала выбирают язык. Первым показываем тот, где уже есть открытый курс
  const tracks = [...new Set(data.map((course) => course.track))].filter(hasFlag);
  const firstOpen = data.find((course) => course.status === 'published' && hasFlag(course.track));
  const selected = track ?? firstOpen?.track ?? tracks[0];
  const courses = data
    .filter((course) => !hasFlag(course.track) || course.track === selected)
    // Открытые первыми, а уровни по порядку: A0, A1, A2…
    .sort(
      (a, b) =>
        (a.track ? 0 : (b.status === 'published') - (a.status === 'published')) ||
        (a.track && b.track ? a.level.localeCompare(b.level) : 0),
    );

  async function pick(course) {
    if (course.status !== 'published') {
      setMessage(ru.course.soonClick);
      return;
    }
    setMessage('');
    try {
      await onPick(course);
    } catch (failure) {
      setMessage(failure.message);
    }
  }

  return (
    <>
      {tracks.length > 1 && (
        <div className={styles.tracks} role="group" aria-label={ru.category.languages}>
          {tracks.map((code) => (
            <button
              key={code}
              type="button"
              className={styles.track}
              aria-pressed={code === selected}
              onClick={() => setTrack(code)}
            >
              <Flag track={code} />
              {ru.category.tracks[code].name}
            </button>
          ))}
        </div>
      )}
      <p className={styles.message} role="status">
        {isStarting ? ru.course.starting : message || t.pickHint}
      </p>
      <ul className={styles.courses}>
        {courses.map((course) => (
          <li key={course._id}>
            <button
              type="button"
              className={styles.course}
              disabled={isStarting}
              onClick={() => pick(course)}
            >
              <span className={styles.badge} aria-hidden="true">
                {isChess(course) ? '♟️' : (course.icon ?? course.level)}
              </span>
              <span className={styles.name}>{course.title}</span>
              <StatusTag isOpen={course.status === 'published'} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
