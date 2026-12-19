import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useLocale } from '@/context/LocaleContext';
import { EMPTY_QUESTION } from '@/lib/lessonDraft';
import { replaceAt } from '@/lib/replaceAt';
import styles from './Admin.module.css';
import editorStyles from './LessonEditor.module.css';

const MAX_QUESTIONS = 50;
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

export function TestTab({ draft: { minutes, questions }, change }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  return (
    <>
      {questions.length > 0 ? (
        <>
          <div className={styles.short}>
            <Input
              label={t.minutes}
              type="number"
              min={1}
              max={120}
              step="any"
              value={minutes}
              onChange={(event) => change({ minutes: event.target.value })}
            />
          </div>
          <p className={styles.soft}>{t.testHint}</p>
        </>
      ) : (
        <p className={styles.soft}>{t.noTest}</p>
      )}
      {questions.map((question, i) => (
        <QuestionFields
          key={i}
          number={i + 1}
          question={question}
          onChange={(changes) =>
            change({ questions: replaceAt(questions, i, { ...question, ...changes }) })
          }
          onRemove={() => change({ questions: questions.filter((item, k) => k !== i) })}
        />
      ))}
      <Button
        variant="plain"
        disabled={questions.length >= MAX_QUESTIONS}
        onClick={() => change({ questions: [...questions, EMPTY_QUESTION] })}
      >
        {t.addQuestion}
      </Button>
    </>
  );
}

function QuestionFields({ number, question, onChange, onRemove }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.lesson;
  const { text, options, correct, explanation } = question;
  const group = useId(); // общее имя кружков: верный ответ только один

  // correct — номер варианта. Удалили вариант выше — номер сдвигается
  function removeOption(index) {
    const next = index === correct ? 0 : correct - (index < correct ? 1 : 0);
    onChange({ options: options.filter((item, k) => k !== index), correct: next });
  }

  return (
    <section className={editorStyles.question}>
      <div className={editorStyles.questionHead}>
        <h2>{fill(t.questionN, { n: number })}</h2>
        <Button
          variant="danger"
          aria-label={fill(t.removeQuestion, { n: number })}
          onClick={onRemove}
        >
          {t.remove}
        </Button>
      </div>
      <Textarea
        label={fill(t.questionText, { n: number })}
        hideLabel
        rows={2}
        placeholder={fill(t.questionText, { n: number })}
        value={text}
        onChange={(event) => onChange({ text: event.target.value })}
        maxLength={500}
      />
      {options.map((option, k) => (
        <div
          key={k}
          className={`${editorStyles.option} ${k === correct ? editorStyles.correct : ''}`}
        >
          <label className={editorStyles.radio}>
            <input
              type="radio"
              name={group}
              checked={k === correct}
              onChange={() => onChange({ correct: k })}
              aria-label={fill(t.correct, { question: number, n: k + 1 })}
            />
          </label>
          <Input
            label={fill(t.optionN, { n: k + 1 })}
            hideLabel
            placeholder={fill(t.optionN, { n: k + 1 })}
            value={option}
            onChange={(event) => onChange({ options: replaceAt(options, k, event.target.value) })}
            maxLength={200}
          />
          <Button
            variant="plain"
            aria-label={fill(t.removeOption, { n: k + 1 })}
            disabled={options.length <= MIN_OPTIONS}
            onClick={() => removeOption(k)}
          >
            ✕
          </Button>
        </div>
      ))}
      <p>
        <Button
          variant="plain"
          disabled={options.length >= MAX_OPTIONS}
          onClick={() => onChange({ options: [...options, ''] })}
        >
          {t.addOption}
        </Button>
      </p>
      <Textarea
        label={t.explanation}
        rows={2}
        value={explanation}
        onChange={(event) => onChange({ explanation: event.target.value })}
        maxLength={1000}
      />
    </section>
  );
}
