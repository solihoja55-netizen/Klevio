import { useDeferredValue } from 'react';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { SCENES } from '@/components/lesson/scenes';
import { LessonHero } from '@/components/lesson/visual/LessonHero';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useLocale } from '@/context/LocaleContext';
import { EMPTY_VISUAL } from '@/lib/lessonDraft';
import { replaceAt } from '@/lib/replaceAt';
import styles from './Admin.module.css';
import editorStyles from './LessonEditor.module.css';

// Поля каждого списка. Размеры те же, что проверяет сервер
const RULE = { max: 8, fields: { left: 100, right: 100 } };
const EXAMPLES = { max: 6, fields: { text: 200, translation: 300, picture: 16 } };
const LINES = { max: 12, fields: { text: 300, translation: 300 } };

export function VisualTab({ draft: { title, visual }, change, course }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson.visual;
  const SCENE_OPTIONS = Object.keys(SCENES).map((code) => ({ code, name: t.scenes[code] }));
  const HERO_OPTIONS = Object.keys(HERO_THEMES).map((code) => ({ code, name: ui.heroes[code] }));
  const preview = useDeferredValue(visual);

  if (!visual) {
    return (
      <>
        <p className={styles.soft}>{t.empty}</p>
        <Button variant="plain" onClick={() => change({ visual: EMPTY_VISUAL })}>
          {t.add}
        </Button>
      </>
    );
  }

  const edit = (changes) => change({ visual: { ...visual, ...changes } });
  // Истории может не быть. Пустую историю не сохраняем: сервер её не примет
  const reading = visual.reading ?? { title: '', lines: [] };
  const editReading = (changes) => {
    const next = { ...reading, ...changes };
    edit({ reading: next.title.trim() || next.lines.length ? next : undefined });
  };

  return (
    <>
      {preview && <LessonHero title={title} visual={preview} track={course.track} titleAs="h2" />}
      <section className={`${editorStyles.question} ${editorStyles.visual}`}>
        <h2>{t.scene}</h2>
        <div className={editorStyles.choices}>
          <Select
            label={t.place}
            options={SCENE_OPTIONS}
            value={visual.scene}
            onChange={(event) => edit({ scene: event.target.value })}
          />
          <Select
            label={t.hero}
            options={HERO_OPTIONS}
            value={visual.hero}
            onChange={(event) => edit({ hero: event.target.value })}
          />
          <Select
            label={t.friend}
            options={HERO_OPTIONS}
            value={visual.friend}
            onChange={(event) => edit({ friend: event.target.value })}
          />
        </div>
        <Textarea
          label={t.bubble}
          hint={t.bubbleHint}
          rows={2}
          value={visual.bubble}
          onChange={(event) => edit({ bubble: event.target.value })}
          maxLength={120}
        />
        <Input
          label={t.lead}
          value={visual.lead}
          onChange={(event) => edit({ lead: event.target.value })}
          maxLength={200}
        />
      </section>
      <section className={editorStyles.question}>
        <h2>{t.rule}</h2>
        <Rows settings={RULE} rows={visual.rule} onChange={(rule) => edit({ rule })} />
        <Input
          label={t.note}
          value={visual.note}
          onChange={(event) => edit({ note: event.target.value })}
          maxLength={200}
        />
      </section>
      <section className={editorStyles.question}>
        <h2>{t.examples}</h2>
        <Rows
          settings={EXAMPLES}
          rows={visual.examples}
          onChange={(examples) => edit({ examples })}
        />
      </section>
      <section className={editorStyles.question}>
        <h2>{t.reading}</h2>
        <Input
          label={t.readingTitle}
          value={reading.title}
          onChange={(event) => editReading({ title: event.target.value })}
          maxLength={100}
        />
        <Rows
          settings={LINES}
          rows={reading.lines}
          onChange={(lines) => editReading({ lines })}
        />
      </section>
      <Button variant="danger" onClick={() => change({ visual: null })}>
        {t.remove}
      </Button>
    </>
  );
}

// Список одинаковых строк. settings: { max, fields: { поле: наибольшая длина } }
function Rows({ settings: { max, fields }, rows, onChange }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.lesson.visual;
  const names = Object.keys(fields);
  const emptyRow = Object.fromEntries(names.map((name) => [name, '']));

  return (
    <>
      {rows.map((row, i) => (
        <div
          key={i}
          className={`${editorStyles.pair} ${names.includes('picture') ? editorStyles.triple : ''}`}
        >
          {names.map((name) => (
            <Input
              key={name}
              label={fill(t.fieldN, { name: t.fields[name], n: i + 1 })}
              hideLabel
              placeholder={t.fields[name]}
              value={row[name]}
              onChange={(event) =>
                onChange(replaceAt(rows, i, { ...row, [name]: event.target.value }))
              }
              maxLength={fields[name]}
            />
          ))}
          <Button
            variant="danger"
            aria-label={fill(t.removeRow, { n: i + 1 })}
            disabled={rows.length === 1}
            onClick={() => onChange(rows.filter((item, k) => k !== i))}
          >
            ✕
          </Button>
        </div>
      ))}
      <p>
        <Button
          variant="plain"
          disabled={rows.length >= max}
          onClick={() => onChange([...rows, emptyRow])}
        >
          {t.addRow}
        </Button>
      </p>
    </>
  );
}
