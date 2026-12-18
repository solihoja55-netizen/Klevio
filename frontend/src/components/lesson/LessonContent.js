import { useEffect, useState } from 'react';
import { BackLink } from '@/components/course/BackLink';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Section } from '@/components/ui/Section';
import { useCabinet } from '@/context/CabinetContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { ChessBoard } from './ChessBoard';
import { FavoriteButton } from './FavoriteButton';
import { Homework } from './Homework';
import styles from './LessonContent.module.css';
import { LessonFinish } from './LessonFinish';
import { LessonNav } from './LessonNav';
import { Figure, LessonText } from './LessonText';
import { NoteEditor } from './NoteEditor';
import { WordCards } from './WordCards';

const t = ru.lesson;

export function LessonContent({ initialLesson, userId }) {
  const { selectCourse, refresh } = useCabinet();
  const [lesson, setLesson] = useState(initialLesson);
  usePageTitle(lesson.title);

  const { course } = lesson;
  const hero = getCategoryHero(course.category?.slug);
  const index = course.lessons.findIndex(({ _id }) => _id === lesson._id);

  // Урок могли открыть по ссылке из другого курса: меню показывает курс этого урока
  useEffect(() => {
    selectCourse(course._id);
  }, [course._id, selectCourse]);

  async function markCompleted() {
    await api('PUT', `/lessons/${lesson._id}/complete`);
    // Сервер открыл домашнее задание: получаем урок заново, уже с его условием
    const { data } = await api('GET', `/lessons/${lesson._id}`);
    setLesson(data);
    refresh();
  }

  return (
    <>
      <BackLink href="/learn" text={t.toLessons} />
      <h1 className={styles.title}>{lesson.title}</h1>
      <p className={styles.position}>
        {fill(t.position, { number: index + 1, total: course.lessons.length })}
      </p>
      <FavoriteButton lessonId={lesson._id} initialIsFavorite={lesson.isFavorite} />
      <Section>
        {lesson.content.trim() ? <LessonText text={lesson.content} /> : <p>{t.empty}</p>}
        {lesson.images.map((image, i) => (
          <Figure key={i} src={image.url} caption={image.alt} />
        ))}
        {lesson.chessPosition && <ChessBoard fen={lesson.chessPosition} />}
      </Section>
      {lesson.words.length > 0 && (
        <Section>
          <WordCards words={lesson.words} hero={hero} track={course.track} />
        </Section>
      )}
      <Section>
        <NoteEditor lessonId={lesson._id} userId={userId} />
      </Section>
      <Section>
        <LessonFinish
          test={lesson.test}
          isCompleted={lesson.isCompleted}
          onComplete={markCompleted}
        />
        {lesson.assignments.length > 0 && (
          <Homework assignments={lesson.assignments} hasTest={Boolean(lesson.test)} />
        )}
      </Section>
      <Section>
        {/* Следующий урок сервер откроет, только когда пройден этот */}
        <LessonNav
          previous={course.lessons[index - 1]}
          next={lesson.isCompleted ? course.lessons[index + 1] : undefined}
        />
      </Section>
    </>
  );
}
