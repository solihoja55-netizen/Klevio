'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { BackLink } from '@/components/course/BackLink';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { readLessonDraft } from '@/lib/lessonDraft';
import styles from './Admin.module.css';
import { ErrorText, useConfirm } from './ConfirmDialog';
import { CourseForm } from './CourseForm';
import courseStyles from './CourseView.module.css';
import { HeroIcon } from './HeroIcon';
import { StatusTag } from './StatusTag';
import { hasOutdated } from './TranslationNotice';

// Какой статус можно поставить из нынешнего
const NEXT_STATUSES = {
  soon: ['published', 'hidden'],
  hidden: ['published', 'soon'],
  published: ['hidden'],
};

export function CourseView({ id }) {
  const { ui, getName } = useLocale();
  const t = ui.admin.course;
  const state = useApi(`/admin/courses/${id}`);
  usePageTitle(getName(state.data?.title));

  return (
    <>
      <BackLink href="/admin/courses" text={t.all} />
      <PageState state={state}>
        {(course) => (
          <>
            <CourseHead course={course} onChange={state.refresh} />
            <div className={styles.two}>
              <Lessons course={course} onChange={state.refresh} />
              <div>
                <Readiness course={course} />
                <CourseForm course={course} onChange={state.refresh} />
              </div>
            </div>
          </>
        )}
      </PageState>
    </>
  );
}

function CourseHead({ course, onChange }) {
  const { ui, getName } = useLocale();
  const t = ui.admin.course;
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const isReady = course.readiness.every(({ isDone }) => isDone);

  function askStatus(status) {
    const { title, text, button, done } = t.actions[status];
    ask({
      title,
      text,
      confirmText: button,
      async onConfirm() {
        await api('PATCH', `/admin/courses/${course._id}`, { status });
        await onChange();
        showToast(done);
      },
    });
  }

  return (
    <div className={styles.head}>
      <div className={styles.row}>
        <HeroIcon hero={getCategoryHero(course.category?.slug)} />
        <h1>{getName(course.title)}</h1>
        <StatusTag status={course.status} />
      </div>
      <div className={styles.row}>
        {NEXT_STATUSES[course.status].map((status) => (
          <Button
            key={status}
            variant={status === 'published' ? 'primary' : 'plain'}
            disabled={status === 'published' && !isReady}
            onClick={() => askStatus(status)}
          >
            {t.actions[status].button}
          </Button>
        ))}
      </div>
      {dialog}
    </div>
  );
}

// Что должно быть готово, чтобы открыть курс. То же самое проверяет сервер
function Readiness({ course }) {
  const { ui, plural } = useLocale();
  const t = ui.admin.course;
  const isReady = course.readiness.every(({ isDone }) => isDone);

  return (
    <>
      <h2>{course.status === 'published' ? t.visible : t.before}</h2>
      <ul className={courseStyles.checks}>
        {course.readiness.map(({ key, isDone }) => (
          <li key={key} className={isDone ? courseStyles.done : undefined}>
            <span>
              {t.ready[key]}
              <span className="visually-hidden">: {isDone ? t.isDone : t.isMissing}</span>
            </span>
          </li>
        ))}
      </ul>
      {!isReady && course.status !== 'published' && <p className={styles.soft}>{t.notReady}</p>}
      {course.students > 0 && <p>{plural(course.students, t.students)}</p>}
    </>
  );
}

function describe({ hasText, questionCount, assignmentCount }, locale) {
  const { ui, fill, plural } = locale;
  const t = ui.admin.course;
  return [
    hasText ? t.text : t.noText,
    questionCount > 0
      ? fill(t.test, { questions: plural(questionCount, ui.lesson.finish.questions) })
      : t.noTest,
    assignmentCount > 0 && t.homework,
  ]
    .filter(Boolean)
    .join(' · ');
}

function Lessons({ course, onChange }) {
  const locale = useLocale();
  const { ui, fill } = locale;
  const t = ui.admin.course;
  const { user } = useAdmin();
  const { ask, dialog } = useConfirm();
  const router = useRouter();
  const moving = useAction();
  const [draftIds, setDraftIds] = useState([]); // в каких уроках остались несохранённые правки

  useEffect(() => {
    setDraftIds(
      course.lessons.filter(({ _id }) => readLessonDraft(user._id, _id)).map(({ _id }) => _id),
    );
  }, [course.lessons, user._id]);

  // index — нынешнее место, считая с 0. Сервер считает с 1, поэтому место выше — это index
  function moveUp({ _id }, index) {
    moving.run(async () => {
      await api('PUT', `/admin/lessons/${_id}/position`, { position: index });
      await onChange();
    });
  }

  function add() {
    ask({
      title: t.newLesson,
      text: t.newLessonText,
      confirmText: ui.admin.courses.create,
      async onConfirm({ title }) {
        const { data } = await api('POST', '/admin/lessons', { courseId: course._id, title });
        router.push(`/admin/lessons/${data._id}`);
      },
      children: <Input label={t.name} name="title" required minLength={2} maxLength={150} />,
    });
  }

  return (
    <section>
      <h2>{t.lessons}</h2>
      <ErrorText error={moving.error} />
      {course.lessons.length === 0 && <p className={styles.soft}>{t.noLessons}</p>}
      <ol className={styles.list}>
        {course.lessons.map((lesson, index) => (
          <li key={lesson._id} className={styles.item}>
            <span className={styles.icon} aria-hidden="true">
              {index + 1}
            </span>
            <span className={styles.itemText}>
              <strong dir="auto">{lesson.title}</strong>
              <span>{describe(lesson, locale)}</span>
            </span>
            {hasOutdated(lesson.translations) && (
              <span className={`${styles.tag} ${styles.warm}`}>{ui.admin.translation.tag}</span>
            )}
            {draftIds.includes(lesson._id) && (
              <span className={`${styles.tag} ${styles.warm}`}>{t.draft}</span>
            )}
            <span className={styles.row}>
              <Button
                variant="plain"
                aria-label={fill(ui.admin.moveUp, { title: lesson.title })}
                disabled={index === 0 || moving.isSending}
                onClick={() => moveUp(lesson, index)}
              >
                ↑
              </Button>
              <Button variant="plain" href={`/admin/lessons/${lesson._id}`}>
                {t.open}
              </Button>
            </span>
          </li>
        ))}
      </ol>
      <Button variant="plain" onClick={add}>
        {t.addLesson}
      </Button>
      {dialog}
    </section>
  );
}
