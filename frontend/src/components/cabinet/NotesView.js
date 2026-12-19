'use client';

import { useState } from 'react';
import { NoteEditor } from '@/components/lesson/NoteEditor';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import styles from './Cards.module.css';
import { PageState } from './PageState';
import { Panel } from './Panel';

export function NotesView() {
  const { ui } = useLocale();
  const t = ui.cabinet.notes;
  const state = useApi('/users/me/notes');

  return (
    <>
      <h1>{ui.cabinet.nav.notes}</h1>
      <PageState state={state}>
        {(notes) =>
          notes.length === 0 ? (
            <EmptyState title={t.empty} text={t.emptyText}>
              <Button href="/learn">{ui.lesson.toLessons}</Button>
            </EmptyState>
          ) : (
            <div className={styles.cards}>
              {notes.map((note) => (
                <NoteCard key={note._id} note={note} />
              ))}
            </div>
          )
        }
      </PageState>
    </>
  );
}

// Редактор тот же, что в уроке: сохраняет сам. Пустая заметка удаляется
function NoteCard({ note }) {
  const { ui, getName } = useLocale();
  const t = ui.cabinet.notes;
  const { user } = useCabinet();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Panel title={note.lesson.title}>
      <p className={styles.place}>{getName(note.course.title)}</p>
      {isEditing ? (
        <NoteEditor lessonId={note.lesson._id} userId={user._id} />
      ) : (
        <>
          <p className={styles.text}>{note.text}</p>
          <div className={styles.buttons}>
            <Button variant="plain" onClick={() => setIsEditing(true)}>
              {t.edit}
            </Button>
            <Button variant="plain" href={`/lessons/${note.lesson._id}`}>
              {t.toLesson}
            </Button>
          </div>
        </>
      )}
    </Panel>
  );
}
