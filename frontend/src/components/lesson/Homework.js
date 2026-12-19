import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SlowNote } from '@/components/ui/SlowNote';
import { Textarea } from '@/components/ui/Textarea';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { api } from '@/lib/api';
import { toFieldErrors } from '@/lib/errors';
import styles from './Homework.module.css';

// Условие закрытого задания сервер не присылает, здесь есть только название
export function Homework({ assignments, hasTest }) {
  const { ui } = useLocale();
  const t = ui.lesson.homework;
  return (
    <div className={styles.homework}>
      <h2>{t.title}</h2>
      {assignments.map((assignment) => (
        <div key={assignment._id} className={styles.card}>
          <h3 className={styles.title} dir="auto">{assignment.title}</h3>
          {assignment.isOpen ? (
            <Assignment assignment={assignment} />
          ) : (
            <p className={styles.locked}>🔒 {hasTest ? t.afterTest : t.afterMark}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// Условие, ответ и оценка. Нужны и в уроке, и на странице «Домашние работы»
export function Assignment({ assignment }) {
  const { ui, fill } = useLocale();
  const t = ui.lesson.homework;
  const { refresh } = useCabinet();
  const [submission, setSubmission] = useState(assignment.submission);
  const isGraded = submission?.status === 'graded';

  function handleSent(sent) {
    setSubmission(sent);
    refresh(); // в меню станет на одну работу меньше
  }

  return (
    <>
      <p className={styles.multiline} dir="auto">
        {assignment.description}</p>
      {submission && (
        <div className={styles.result} role="status">
          <strong>
            {fill(t[submission.status], { score: submission.score, max: assignment.maxScore })}
          </strong>
          {submission.feedback && (
            <p className={styles.multiline}>{fill(t.feedback, { text: submission.feedback })}</p>
          )}
        </div>
      )}
      {isGraded ? (
        <p className={styles.multiline}>
          {t.answer}: {submission.text || submission.url}
        </p>
      ) : (
        <WorkForm assignmentId={assignment._id} submission={submission} onSent={handleSent} />
      )}
    </>
  );
}

// Поля не очищаем: до проверки ответ можно изменить, а при ошибке текст остаётся
function WorkForm({ assignmentId, submission, onSent }) {
  const { ui, getErrorText } = useLocale();
  const t = ui.lesson.homework;
  const [isSending, setIsSending] = useState(false);
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const work = { text: data.get('text').trim(), url: data.get('url').trim() || null };
    if (!work.text && !work.url) {
      setErrors({ text: { code: 'EMPTY_ANSWER' } });
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      const { data: sent } = await api('PUT', `/assignments/${assignmentId}/submission`, work);
      onSent(sent);
    } catch (error) {
      setErrors(toFieldErrors(error, ['text', 'url']));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Textarea
        label={t.answer}
        name="text"
        rows={4}
        maxLength={10000}
        defaultValue={submission?.text}
        error={errors.text}
      />
      <Input
        label={t.url}
        name="url"
        type="url"
        placeholder="https://"
        hint={t.urlHint}
        maxLength={500}
        defaultValue={submission?.url ?? ''}
        error={errors.url}
      />
      {errors.form && (
        <p className={styles.error} role="alert">
          {getErrorText(errors.form)}
        </p>
      )}
      <Button type="submit" disabled={isSending}>
        {isSending && t.sending}
        {!isSending && (submission ? t.resend : t.send)}
      </Button>
      <div>
        <SlowNote isWaiting={isSending} />
      </div>
    </form>
  );
}
