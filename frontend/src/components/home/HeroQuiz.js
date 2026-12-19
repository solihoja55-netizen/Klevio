'use client';

import { useState } from 'react';
import { Character } from '@/components/character/Character';
import { OptionButton } from '@/components/ui/OptionButton';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './HeroQuiz.module.css';
import { SectionTitle } from './SectionTitle';

// Разминка на главной. Это не тест: алмазы не начисляются, поэтому ответы лежат прямо в ru.json
export function HeroQuiz() {
  const { ui } = useLocale();
  const t = ui.home.quiz;
  const HEROES = Object.keys(t.questions);
  const [hero, setHero] = useState(HEROES[0]);
  const [answer, setAnswer] = useState(null); // номер выбранного варианта

  const question = t.questions[hero];
  const isAnswered = answer !== null;
  const isCorrect = answer === question.correct;
  const result = isCorrect ? 'correct' : 'wrong';

  function chooseHero(next) {
    setHero(next);
    setAnswer(null);
  }

  let mood = 'idle';
  if (isAnswered) {
    mood = isCorrect ? 'win' : 'sad';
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
          <h3 className={styles.question}>{question.text}</h3>
          {question.options.map((option, i) => (
            <OptionButton
              key={i}
              state={answer === i ? result : 'idle'}
              disabled={isCorrect}
              onClick={() => setAnswer(i)}
            >
              {option}
            </OptionButton>
          ))}
          {/* aria-live: программа чтения экрана прочитает ответ вслух */}
          <p className={`${styles.result} ${styles[result]}`} aria-live="polite">
            {isAnswered && (isCorrect ? question.explanation : t.wrong)}
          </p>
        </div>
      </div>
    </Section>
  );
}
