'use client';

import { useEffect, useRef, useState } from 'react';
import { Character } from '@/components/character/Character';
import { Button } from '@/components/ui/Button';
import { OptionButton } from '@/components/ui/OptionButton';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import { NEW_QUIZ, readQuizzes, saveQuiz, saveQuizHero } from '@/lib/heroQuiz';
import styles from './HeroQuiz.module.css';
import { SectionTitle } from './SectionTitle';

// Разминка на главной: у каждого героя 5 вопросов. Это не тест: алмазы не начисляются,
// поэтому правильные ответы лежат прямо в словаре, а нажатые — в браузере
export function HeroQuiz() {
  const { ui } = useLocale();
  const t = ui.home.quiz;
  const HEROES = Object.keys(t.questions);
  const [hero, setHero] = useState(HEROES[0]);
  const [quizzes, setQuizzes] = useState({});
  const titleRef = useRef(null);

  // Страницу сначала рисует сервер, а он ответов не знает. Читаем их, когда страница открылась
  useEffect(() => {
    const saved = readQuizzes(t.questions);
    setQuizzes(saved.quizzes);
    setHero((old) => saved.hero ?? old);
  }, [t.questions]);

  const questions = t.questions[hero];
  const { step, answers } = quizzes[hero] ?? NEW_QUIZ;
  const question = questions[step]; // undefined: все вопросы пройдены
  const answer = answers[step]?.at(-1); // последний нажатый вариант
  const isAnswered = answer !== undefined;
  const isCorrect = isAnswered && answer === question?.correct;

  function change(quiz) {
    setQuizzes((old) => ({ ...old, [hero]: quiz }));
    saveQuiz(hero, quiz);
  }

  function chooseHero(name) {
    setHero(name);
    saveQuizHero(name);
  }

  // Нажатая кнопка исчезнет, поэтому переносим фокус на заголовок
  function goTo(quiz) {
    change(quiz);
    titleRef.current.focus({ preventScroll: true });
  }

  function choose(option) {
    change({ step, answers: [...answers.slice(0, step), [...(answers[step] ?? []), option]] });
  }

  let mood = 'idle';
  if (!question || isCorrect) {
    mood = 'win';
  } else if (isAnswered) {
    mood = 'sad';
  }

  return (
    <Section tone="tint">
      <SectionTitle title={t.title} text={t.text} />
      <div className={styles.heroes} role="group" aria-label={t.heroes}>
        {HEROES.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.hero}
            aria-pressed={name === hero}
            onClick={() => chooseHero(name)}
          >
            <Character hero={name} className={styles.small} decorative />
            {ui.heroes[name]}
          </button>
        ))}
      </div>
      <div className={styles.duel}>
        {/* key: новый герой начинает движение сначала */}
        <Character key={hero} hero={hero} state={mood} className={styles.big} decorative />
        <div>
          {question && <Step number={step + 1} total={questions.length} />}
          <h3 ref={titleRef} tabIndex={-1} className={styles.question}>
            {question ? question.text : t.done}
          </h3>
          {question ? (
            <>
              {question.options.map((option, i) => (
                <OptionButton
                  key={`${step}-${i}`}
                  state={getState(i, answer, isCorrect)}
                  disabled={isCorrect}
                  onClick={() => choose(i)}
                >
                  {option}
                </OptionButton>
              ))}
              {/* aria-live: программа чтения экрана прочитает ответ вслух */}
              <p
                className={`${styles.result} ${isCorrect ? styles.correct : styles.wrong}`}
                aria-live="polite"
              >
                {isAnswered && (isCorrect ? question.explanation : t.wrong)}
              </p>
              {/* Место под кнопку занято всегда, чтобы страница не прыгала */}
              <div className={styles.next}>
                {isCorrect && (
                  <Button onClick={() => goTo({ step: step + 1, answers })}>
                    {step + 1 < questions.length ? ui.test.next : ui.test.toResult}
                  </Button>
                )}
              </div>
            </>
          ) : (
            <Result questions={questions} answers={answers} onRestart={() => goTo(NEW_QUIZ)} />
          )}
        </div>
      </div>
    </Section>
  );
}

function getState(option, answer, isCorrect) {
  if (option !== answer) {
    return 'idle';
  }
  return isCorrect ? 'correct' : 'wrong';
}

function Step({ number, total }) {
  const { ui, fill } = useLocale();
  return <p className={styles.step}>{fill(ui.test.question, { number, total })}</p>;
}

// Сколько вопросов угадали сразу, без второй попытки
function Result({ questions, answers, onRestart }) {
  const { ui, fill } = useLocale();
  const t = ui.home.quiz;
  const count = questions.filter(({ correct }, i) => answers[i]?.[0] === correct).length;
  return (
    <>
      <p className={styles.score}>{fill(t.score, { count, total: questions.length })}</p>
      <Button onClick={onRestart}>{t.restart}</Button>
    </>
  );
}
