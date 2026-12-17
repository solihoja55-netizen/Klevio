import { useState } from 'react';
import { BackLink } from '@/components/course/BackLink';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { SlowNote } from '@/components/ui/SlowNote';
import { fill, formatTime, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import { HeroStage } from './HeroStage';
import styles from './TestRules.module.css';

const t = ru.test;

export function TestRules({ test, onStart, error }) {
  const [isStarting, setIsStarting] = useState(false);
  const { questions, timer, lives, diamonds, reload } = t.rules;
  const summary = fill(questions, {
    questions: plural(test.questionCount, ru.lesson.finish.questions),
    time: formatTime(test.timeLimit),
  });

  async function handleClick() {
    setIsStarting(true);
    await onStart(); // после успеха вместо правил появятся вопросы
    setIsStarting(false);
  }

  return (
    <Section>
      <div className={styles.grid}>
        <HeroStage hero={getCategoryHero(test.course.category?.slug)} />
        <div>
          <BackLink href={`/lessons/${test.lesson._id}`} text={ru.result.toLesson} />
          <h1>{fill(t.title, { lesson: test.lesson.title })}</h1>
          <ul className={styles.rules}>
            {[summary, timer, lives, diamonds, reload].map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <Button onClick={handleClick} disabled={isStarting}>
            {isStarting ? t.starting : t.start}
          </Button>
          <div>
            <SlowNote isWaiting={isStarting} />
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </Section>
  );
}
