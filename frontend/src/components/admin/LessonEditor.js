'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { BackLink } from '@/components/course/BackLink';
import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useLessonDraft } from '@/hooks/useLessonDraft';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { ErrorText, useConfirm } from './ConfirmDialog';
import editorStyles from './LessonEditor.module.css';
import { BoardTab, HomeworkTab, ImagesTab, TextTab, WordsTab } from './LessonTabs';
import { PracticeTab } from './PracticeTab';
import { Tabs } from './Tabs';
import { TestTab } from './TestTab';
import { OriginalNote, TranslationNotice } from './TranslationNotice';
import { VisualTab } from './VisualTab';

const TABS = {
  text: TextTab,
  visual: VisualTab,
  words: WordsTab,
  images: ImagesTab,
  board: BoardTab,
  test: TestTab,
  practice: PracticeTab,
  homework: HomeworkTab,
};

export function LessonEditor({ id }) {
  const { user } = useAdmin();
  const editor = useLessonDraft(id, user._id);

  return (
    <PageState state={{ data: editor.draft, error: editor.error, reload: editor.load }}>
      {() => <Editor editor={editor} />}
    </PageState>
  );
}

// Число рядом с вкладкой: сколько внутри слов, картинок, вопросов
function getTabs({ words, images, questions, practice, assignments, fen }, course, locale) {
  const { ui } = locale;
  const t = ui.admin.lesson;
  const counts = {
    words: words.length,
    images: images.length,
    test: questions.length,
    practice: practice.length,
    homework: assignments.length,
  };
  // Доска нужна шахматам. В другом курсе показываем её, только если позиция уже есть
  const hasBoard = course.category?.slug === 'chess' || Boolean(fen);
  return Object.keys(TABS)
    .filter((name) => name !== 'board' || hasBoard)
    .map((name) => ({ name, text: [t.tabs[name], counts[name] || ''].join(' ').trim() }));
}

function Editor({ editor }) {
  const locale = useLocale();
  const { ui, fill, getName } = locale;
  const t = ui.admin.lesson;
  const { lesson, draft, isDirty, isConflict, isSending, errors, serverError, change } = editor;
  const { showToast } = useAdmin();
  const [tab, setTab] = useState('text');
  const errorsRef = useRef(null);
  const Tab = TABS[tab];
  usePageTitle(lesson.title);

  useEffect(() => {
    if (errors.length > 0 || serverError) {
      errorsRef.current.scrollIntoView({ block: 'center' });
    }
  }, [errors, serverError]);

  async function handleSave() {
    if (await editor.save()) {
      showToast(t.saved);
    }
  }

  return (
    <>
      <BackLink href={`/admin/courses/${lesson.courseId}`} text={getName(lesson.course.title)} />
      <div className={styles.head}>
        <h1>{lesson.title}</h1>
        <DeleteLesson editor={editor} />
      </div>
      <Notice editor={editor} />
      <TranslationNotice translations={lesson.translations} />
      <OriginalNote track={lesson.course.track} />
      <Tabs label={t.tabsLabel} tabs={getTabs(draft, lesson.course, locale)} value={tab} onChange={setTab} />
      {/* disabled выключает сразу все поля, пока урок сохраняется */}
      <fieldset className={editorStyles.fields} disabled={isSending}>
        <Tab draft={draft} change={change} course={lesson.course} topics={lesson.practiceTopics} />
      </fieldset>
      <div ref={errorsRef} className={styles.error} role="alert">
        {errors.map(({ name, n, count }) => (
          <p key={`${name}-${n}`}>{fill(t.errors[name], { n, count })}</p>
        ))}
        <ErrorText error={serverError} />
      </div>
      <div className={editorStyles.save}>
        <Button onClick={handleSave} disabled={isSending || isConflict || !isDirty}>
          {isSending ? ui.admin.sending : t.save}
        </Button>
        <span role="status">{getStatus(editor, locale)}</span>
        <SlowNote isWaiting={isSending} />
      </div>
    </>
  );
}

function getStatus({ isDirty, isStored }, locale) {
  const { ui } = locale;
  const t = ui.admin.lesson;
  if (!isDirty) {
    return t.clean;
  }
  return isStored ? t.dirty : t.dirtyUnsafe;
}

// Вернули правки с прошлого раза или урок тем временем изменили в другом месте
function Notice({ editor }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  const { ask, dialog } = useConfirm();

  if (editor.isConflict) {
    return (
      <div className={styles.notice} role="alert">
        <p>{t.conflict}</p>
        <div className={styles.row}>
          <Button variant="plain" onClick={editor.keepMine}>
            {t.keepMine}
          </Button>
          <Button variant="plain" onClick={editor.reset}>
            {t.takeServer}
          </Button>
        </div>
      </div>
    );
  }
  if (!editor.isRestored || !editor.isDirty) {
    return null;
  }
  return (
    <div className={styles.notice}>
      <p>{t.restored}</p>
      <Button
        variant="plain"
        onClick={() =>
          ask({
            title: t.resetTitle,
            text: t.resetText,
            confirmText: t.resetConfirm,
            onConfirm: editor.reset,
          })
        }
      >
        {t.reset}
      </Button>
      {dialog}
    </div>
  );
}

function DeleteLesson({ editor }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  const { lesson, forget } = editor;
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const router = useRouter();

  function handleClick() {
    ask({
      title: t.deleteTitle,
      text: t.deleteText,
      confirmText: t.delete,
      async onConfirm() {
        await api('DELETE', `/admin/lessons/${lesson._id}`);
        forget();
        showToast(t.deleted);
        router.replace(`/admin/courses/${lesson.courseId}`);
      },
    });
  }

  return (
    <>
      <Button variant="danger" onClick={handleClick}>
        {t.delete}
      </Button>
      {dialog}
    </>
  );
}
