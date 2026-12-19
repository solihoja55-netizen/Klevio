import { useDeferredValue } from 'react';
import { ChessBoard } from '@/components/lesson/ChessBoard';
import { LessonText } from '@/components/lesson/LessonText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useLocale } from '@/context/LocaleContext';
import { EMPTY_ASSIGNMENT, isFenCorrect } from '@/lib/lessonDraft';
import { replaceAt } from '@/lib/replaceAt';
import styles from './Admin.module.css';
import editorStyles from './LessonEditor.module.css';

const MAX_WORDS = 100;
const MAX_IMAGES = 20;
const MAX_ASSIGNMENTS = 10;

// Вкладки редактора. draft — черновик урока, change({ поле: значение }) его меняет

export function TextTab({ draft, change }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  // Длинный урок рисуется заметное время. Поле не ждёт предпросмотр, тот обновится чуть позже
  const preview = useDeferredValue(draft.content);

  return (
    <div className={styles.two}>
      <div className={editorStyles.source}>
        <Input
          label={t.name}
          value={draft.title}
          onChange={(event) => change({ title: event.target.value })}
          maxLength={150}
        />
        <Textarea
          label={t.content}
          hint={t.contentHint}
          value={draft.content}
          onChange={(event) => change({ content: event.target.value })}
          maxLength={40000}
        />
      </div>
      <div>
        <h2>{t.preview}</h2>
        <div className={editorStyles.preview}>
          {preview.trim() ? <LessonText text={preview} /> : <p>{t.previewEmpty}</p>}
        </div>
      </div>
    </div>
  );
}

export function WordsTab({ draft: { words }, change }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.lesson;
  function edit(index, changes) {
    change({ words: replaceAt(words, index, { ...words[index], ...changes }) });
  }

  return (
    <>
      <p className={styles.soft}>{t.wordsHint}</p>
      {words.map(({ word, translation, picture }, i) => (
        <div key={i} className={`${editorStyles.pair} ${editorStyles.triple}`}>
          <Input
            label={fill(t.wordN, { n: i + 1 })}
            hideLabel
            placeholder={t.word}
            value={word}
            onChange={(event) => edit(i, { word: event.target.value })}
            maxLength={100}
          />
          <Input
            label={fill(t.translationN, { n: i + 1 })}
            hideLabel
            placeholder={t.translation}
            value={translation}
            onChange={(event) => edit(i, { translation: event.target.value })}
            maxLength={200}
          />
          <Input
            label={fill(t.pictureN, { n: i + 1 })}
            hideLabel
            placeholder={t.picture}
            value={picture ?? ''}
            onChange={(event) => edit(i, { picture: event.target.value })}
            maxLength={16}
          />
          <Button
            variant="danger"
            aria-label={fill(t.removeWord, { n: i + 1 })}
            onClick={() => change({ words: words.filter((item, k) => k !== i) })}
          >
            ✕
          </Button>
        </div>
      ))}
      <Button
        variant="plain"
        disabled={words.length >= MAX_WORDS}
        onClick={() => change({ words: [...words, { word: '', translation: '' }] })}
      >
        {t.addWord}
      </Button>
    </>
  );
}

export function ImagesTab({ draft: { images }, change }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.lesson;
  function edit(index, changes) {
    change({ images: replaceAt(images, index, { ...images[index], ...changes }) });
  }

  return (
    <>
      <p className={styles.soft}>{t.imagesHint}</p>
      {images.map(({ url, alt }, i) => (
        <div key={i} className={editorStyles.pair}>
          <Input
            label={fill(t.imageUrlN, { n: i + 1 })}
            hideLabel
            type="url"
            placeholder="https://"
            value={url}
            onChange={(event) => edit(i, { url: event.target.value })}
            maxLength={500}
          />
          <Input
            label={fill(t.imageAltN, { n: i + 1 })}
            hideLabel
            placeholder={t.imageAlt}
            value={alt}
            onChange={(event) => edit(i, { alt: event.target.value })}
            maxLength={200}
          />
          <Button
            variant="danger"
            aria-label={fill(t.removeImage, { n: i + 1 })}
            onClick={() => change({ images: images.filter((item, k) => k !== i) })}
          >
            ✕
          </Button>
          {url.startsWith('https://') && <img src={url} alt={alt} className={editorStyles.thumb} />}
        </div>
      ))}
      <Button
        variant="plain"
        disabled={images.length >= MAX_IMAGES}
        onClick={() => change({ images: [...images, { url: '', alt: '' }] })}
      >
        {t.addImage}
      </Button>
    </>
  );
}

export function BoardTab({ draft, change }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  const fen = draft.fen.trim();

  return (
    <div className={styles.two}>
      <Textarea
        label={t.fen}
        rows={3}
        value={draft.fen}
        onChange={(event) => change({ fen: event.target.value })}
        maxLength={120}
        error={fen && !isFenCorrect(fen) ? t.fenWrong : undefined}
      />
      <div>
        {isFenCorrect(fen) ? <ChessBoard fen={fen} /> : <p className={styles.soft}>{t.fenHint}</p>}
      </div>
    </div>
  );
}

export function HomeworkTab({ draft: { assignments }, change }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson;
  function edit(index, changes) {
    change({ assignments: replaceAt(assignments, index, { ...assignments[index], ...changes }) });
  }

  return (
    <>
      <p className={styles.soft}>{assignments.length > 0 ? t.homeworkHint : t.noHomework}</p>
      {assignments.map(({ _id, title, description, maxScore }, i) => (
        <div key={_id ?? i} className={editorStyles.question}>
          <Input
            label={t.homeworkName}
            value={title}
            onChange={(event) => edit(i, { title: event.target.value })}
            maxLength={150}
          />
          <Textarea
            label={t.homeworkText}
            rows={4}
            value={description}
            onChange={(event) => edit(i, { description: event.target.value })}
            maxLength={5000}
          />
          <div className={styles.short}>
            <Input
              label={t.maxScore}
              type="number"
              min={1}
              max={100}
              value={maxScore}
              onChange={(event) => edit(i, { maxScore: event.target.value })}
            />
          </div>
          <Button
            variant="danger"
            onClick={() => change({ assignments: assignments.filter((item, k) => k !== i) })}
          >
            {t.removeHomework}
          </Button>
        </div>
      ))}
      <Button
        variant="plain"
        disabled={assignments.length >= MAX_ASSIGNMENTS}
        onClick={() => change({ assignments: [...assignments, EMPTY_ASSIGNMENT] })}
      >
        {t.addHomework}
      </Button>
    </>
  );
}
