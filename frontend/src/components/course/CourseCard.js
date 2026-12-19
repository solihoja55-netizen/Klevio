'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import styles from './cards.module.css';
import { CourseBadge } from './CourseBadge';
import { StatusTag } from './StatusTag';

const REPLY_MS = 1800;

// Открытый курс — ссылка. Курс «Скоро» — кнопка: страницу не открывает, а объясняет почему
export function CourseCard({ course, hero, index }) {
  const { ui, getName } = useLocale();
  const [isReplying, setIsReplying] = useState(false);

  useEffect(() => {
    if (!isReplying) {
      return undefined;
    }
    const timer = setTimeout(() => setIsReplying(false), REPLY_MS);
    return () => clearTimeout(timer);
  }, [isReplying]);

  const isOpen = course.status === 'published';
  // Отрицательная задержка: соседние герои показывают разные моменты одного движения
  const style = { ...HERO_THEMES[hero], '--delay': `${index * -0.73}s` };

  const content = (
    <>
      <span className={styles.name}>{getName(course.title)}</span>
      {/* aria-live: программа чтения экрана прочитает ответ вслух */}
      <span className={styles.status} aria-live="polite">
        {isReplying ? ui.course.soonClick : <StatusTag isOpen={isOpen} />}
      </span>
      <span className={styles.figure}>
        <Character hero={hero} state={isReplying ? 'win' : 'idle'} decorative />
        <span className={styles.badge} aria-hidden="true">
          <CourseBadge course={course} />
        </span>
      </span>
    </>
  );

  if (isOpen) {
    return (
      <Link href={`/courses/${course._id}`} className={styles.card} style={style}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={`${styles.card} ${styles.closed}`}
      style={style}
      onClick={() => setIsReplying(true)}
    >
      {content}
    </button>
  );
}
