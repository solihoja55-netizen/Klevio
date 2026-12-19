'use client';

import { useRef, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { MoreButton } from '@/components/ui/MoreButton';
import { SlowNote } from '@/components/ui/SlowNote';
import { Textarea } from '@/components/ui/Textarea';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { usePages } from '@/hooks/usePages';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { ErrorText } from './ConfirmDialog';
import { HeroIcon } from './HeroIcon';
import reviewStyles from './SubmissionsView.module.css';
import { Tabs } from './Tabs';

const EMPTY_REVIEW = { score: '', feedback: '' };

export function SubmissionsView() {
  const { ui } = useLocale();
  const t = ui.admin.submissions;
  const { counts, refreshCounts } = useAdmin();
  const [status, setStatus] = useState('submitted');
  const [attempt, setAttempt] = useState(0);
  // Что написали под каждой работой: { id: { score, feedback } }.
  // Отзыв не пропадёт, если открыть соседнюю работу
  const [reviews, setReviews] = useState({});

  function handleReviewed(id) {
    setReviews(({ [id]: _, ...rest }) => rest);
    reload();
  }

  function reload() {
    setAttempt((count) => count + 1);
    refreshCounts();
  }

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.submissions}</h1>
      </div>
      <Tabs
        label={t.tabsLabel}
        tabs={Object.entries(t.statuses).map(([name, text]) => ({
          name,
          text: `${text} ${counts?.[name] ?? ''}`.trim(),
        }))}
        value={status}
        onChange={setStatus}
      />
      {/* key: после проверки и для другой вкладки список начинается заново */}
      <SubmissionList
        key={`${status}-${attempt}`}
        status={status}
        reviews={reviews}
        setReviews={setReviews}
        onReviewed={handleReviewed}
        onReload={reload}
      />
    </>
  );
}

function SubmissionList({ status, reviews, setReviews, onReviewed, onReload }) {
  const { ui, formatDateTime } = useLocale();
  const t = ui.admin.submissions;
  const state = usePages(`/admin/submissions?status=${status}&limit=20`);
  const [chosenId, setChosenId] = useState(null);
  const detailsRef = useRef(null);

  function choose(id) {
    setChosenId(id);
    // На телефоне работа ниже списка: прокручиваем к ней
    detailsRef.current.scrollIntoView({ block: 'nearest' });
  }

  return (
    <PageState state={state}>
      {(submissions) => {
        if (submissions.length === 0) {
          return <EmptyState title={status === 'submitted' ? t.allDone : t.empty} />;
        }
        const chosen = submissions.find(({ _id }) => _id === chosenId) ?? submissions[0];
        return (
          <div className={reviewStyles.layout}>
            <div>
              {submissions.map((submission) => (
                <button
                  key={submission._id}
                  type="button"
                  className={styles.item}
                  aria-pressed={submission === chosen}
                  onClick={() => choose(submission._id)}
                >
                  <HeroIcon hero={submission.userId?.hero ?? 'book'} />
                  <span className={styles.itemText}>
                    <strong>{submission.userId?.name ?? t.noUser}</strong>
                    <span>{formatDateTime(submission.updatedAt)}</span>
                  </span>
                </button>
              ))}
              <MoreButton {...state.more} />
            </div>
            <div ref={detailsRef}>
              <Details
                key={chosen._id}
                submission={chosen}
                review={reviews[chosen._id] ?? EMPTY_REVIEW}
                onChange={(changes) =>
                  setReviews((old) => ({
                    ...old,
                    [chosen._id]: { ...EMPTY_REVIEW, ...old[chosen._id], ...changes },
                  }))
                }
                onReviewed={onReviewed}
                onReload={onReload}
              />
            </div>
          </div>
        );
      }}
    </PageState>
  );
}

function Details({ submission, review, onChange, onReviewed, onReload }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.admin.submissions;
  const { userId: user, assignmentId: assignment, text, url, status, score, feedback } = submission;
  const lesson = assignment?.lessonId;

  return (
    <>
      <h2>{user?.name ?? t.noUser}</h2>
      <p className={styles.soft}>
        {[getName(lesson?.courseId?.title), lesson?.title, assignment?.title].filter(Boolean).join(' · ')}
      </p>
      <p className={reviewStyles.task}>{assignment?.description}</p>
      <div className={reviewStyles.answer}>
        {text && <p>{text}</p>}
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer nofollow">
            {url}
          </a>
        )}
      </div>
      {status === 'submitted' ? (
        <ReviewForm
          submission={submission}
          review={review}
          onChange={onChange}
          onReviewed={onReviewed}
          onReload={onReload}
        />
      ) : (
        <>
          <h3>
            {status === 'graded'
              ? fill(t.result, { score, max: assignment?.maxScore })
              : t.wasReturned}
          </h3>
          <p className={reviewStyles.feedback}>{feedback || t.noFeedback}</p>
        </>
      )}
    </>
  );
}

function ReviewForm({ submission, review, onChange, onReviewed, onReload }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.submissions;
  const { showToast } = useAdmin();
  const { isSending, error, run } = useAction();
  const [problem, setProblem] = useState(null); // имя текста в словаре
  const max = submission.assignmentId.maxScore;

  async function send(body, done) {
    setProblem(null);
    const isSaved = await run(() =>
      // version: если ученик успел изменить работу, сервер не примет оценку за старый вариант
      api('PATCH', `/admin/submissions/${submission._id}`, { ...body, version: submission.version }),
    );
    if (isSaved) {
      showToast(done);
      onReviewed(submission._id);
    }
  }

  function grade(event) {
    event.preventDefault();
    const score = Number(review.score);
    if (review.score === '' || !Number.isInteger(score) || score < 0 || score > max) {
      setProblem('scoreError');
      return;
    }
    send({ status: 'graded', score, feedback: review.feedback }, t.graded);
  }

  function giveBack() {
    if (!review.feedback.trim()) {
      setProblem('feedbackError');
      return;
    }
    send({ status: 'returned', feedback: review.feedback }, t.returned);
  }

  return (
    <form onSubmit={grade} noValidate>
      <div className={styles.short}>
        <Input
          label={fill(t.score, { max })}
          type="number"
          min={0}
          max={max}
          value={review.score}
          onChange={(event) => onChange({ score: event.target.value })}
        />
      </div>
      <Textarea
        label={t.feedback}
        rows={4}
        placeholder={t.feedbackPlaceholder}
        value={review.feedback}
        onChange={(event) => onChange({ feedback: event.target.value })}
        maxLength={2000}
      />
      {problem && (
        <p className={styles.error} role="alert">
          {fill(t[problem], { max })}
        </p>
      )}
      <ErrorText error={error} />
      <div className={styles.row}>
        {error?.code === 'SUBMISSION_CHANGED' ? (
          <Button onClick={onReload}>{t.openNew}</Button>
        ) : (
          <>
            <Button type="submit" disabled={isSending}>
              {isSending ? ui.admin.sending : t.grade}
            </Button>
            <Button variant="plain" onClick={giveBack} disabled={isSending}>
              {t.giveBack}
            </Button>
          </>
        )}
        <SlowNote isWaiting={isSending} />
      </div>
    </form>
  );
}
