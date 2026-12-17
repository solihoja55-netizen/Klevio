import { useState } from 'react';
import { Banner } from '@/components/course/Banner';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { hasFlag } from '@/components/course/Flag';
import { Section } from '@/components/ui/Section';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { ChessBoard } from './ChessBoard';
import { Homework } from './Homework';
import { LessonFinish } from './LessonFinish';
import { LessonNav } from './LessonNav';
import { Figure, LessonText } from './LessonText';
import { NoteEditor } from './NoteEditor';
import { WordCards } from './WordCards';

const t = ru.lesson;

export function LessonContent({ initialLesson, userId }) {
  const [lesson, setLesson] = useState(initialLesson);
  usePageTitle(lesson.title);

  const { course } = lesson;
  const hero = getCategoryHero(course.category?.slug);
  const index = course.lessons.findIndex(({ _id }) => _id === lesson._id);

  async function markCompleted() {
    await api('PUT', `/lessons/${lesson._id}/complete`);
    // Сервер открыл домашнее задание: получаем урок заново, уже с его условием
    const { data } = await api('GET', `/lessons/${lesson._id}`);
    setLesson(data);
  }

  return (
    <>
      <Banner
        hero={hero}
        heroState={lesson.isCompleted ? 'win' : 'idle'}
        back={{ href: `/courses/${course._id}`, text: course.title }}
        title={lesson.title}
      >
        <p>{fill(t.position, { number: index + 1, total: course.lessons.length })}</p>
      </Banner>
      <Section>
        {lesson.content.trim() ? <LessonText text={lesson.content} /> : <p>{t.empty}</p>}
        {lesson.images.map((image, i) => (
          <Figure key={i} src={image.url} caption={image.alt} />
        ))}
        {lesson.chessPosition && <ChessBoard fen={lesson.chessPosition} />}
      </Section>
      {lesson.words.length > 0 && (
        <Section tone="tint">
          <WordCards words={lesson.words} hero={hero} isLanguage={hasFlag(course.track)} />
        </Section>
      )}
      <Section>
        <NoteEditor lessonId={lesson._id} userId={userId} />
      </Section>
      <Section tone="tint">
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
        <LessonNav previous={course.lessons[index - 1]} next={course.lessons[index + 1]} />
      </Section>
    </>
  );
}
