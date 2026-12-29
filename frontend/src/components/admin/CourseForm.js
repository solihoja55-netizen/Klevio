import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SlowNote } from '@/components/ui/SlowNote';
import { Textarea } from '@/components/ui/Textarea';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import { replaceAt } from '@/lib/replaceAt';
import SUBJECTS from '@/lib/subjects.json';
import styles from './Admin.module.css';
import { ErrorText, useConfirm } from './ConfirmDialog';
import editorStyles from './LessonEditor.module.css';
import { OriginalNote, TranslationNotice } from './TranslationNotice';

const MAX_POINTS = 12;

// У языков и шахмат раздел, уровень и значок не меняются: их задаёт направление курса
export function CourseForm({ course, onChange }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.admin.course;
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const { isSending, error, run } = useAction();
  const router = useRouter();
  const [points, setPoints] = useState(course.startPoints);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (!course.track) {
      values.startPoints = points.map(({ label, lesson }) => ({ label, lesson: Number(lesson) }));
    }
    const isSaved = await run(() => api('PATCH', `/admin/courses/${course._id}`, values));
    if (isSaved) {
      showToast(t.saved);
      onChange();
    }
  }

  function askDelete() {
    ask({
      title: t.deleteTitle,
      text: fill(t.deleteText, { title: getName(course.title) }),
      confirmText: t.delete,
      async onConfirm() {
        await api('DELETE', `/admin/courses/${course._id}`);
        showToast(t.deleted);
        router.replace('/admin/courses');
      },
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <OriginalNote track={course.track} />
        <TranslationNotice translations={course.translations} />
        <Input label={t.name} name="title" defaultValue={course.title} required minLength={2} maxLength={100} />
        <Textarea
          label={t.description}
          name="description"
          rows={4}
          defaultValue={course.description}
          maxLength={2000}
        />
        {!course.track && (
          <>
            <GeneralFields course={course} />
            <StartPoints points={points} onChange={setPoints} total={course.lessons.length} />
          </>
        )}
        <ErrorText error={error} />
        <div className={styles.row}>
          <Button type="submit" disabled={isSending}>
            {isSending ? ui.admin.sending : t.save}
          </Button>
          {course.lessons.length === 0 && (
            <Button variant="danger" onClick={askDelete}>
              {t.delete}
            </Button>
          )}
          <SlowNote isWaiting={isSending} />
        </div>
        {course.lessons.length > 0 && <p className={styles.soft}>{t.cannotDelete}</p>}
      </form>
      {dialog}
    </>
  );
}

function GeneralFields({ course }) {
  const { ui, getName } = useLocale();
  const t = ui.admin.course;
  const LEVELS = Object.entries(ui.admin.levels).map(([code, name]) => ({ code, name }));
  const categories = useApi('/admin/categories');
  // Пока список не пришёл, в нём есть хотя бы нынешний раздел
  const options = (categories.data ?? [course.category]).map(({ _id, name }) => ({
    code: _id,
    name: getName(name),
  }));

  return (
    <>
      <Select
        key={categories.data ? 'ready' : 'loading'}
        label={ui.admin.courses.category}
        name="categoryId"
        defaultValue={course.categoryId}
        placeholder={ui.admin.courses.chooseCategory}
        options={options}
      />
      <Input
        label={t.subject}
        name="subject"
        hint={t.subjectHint}
        defaultValue={course.subject ?? ''}
        maxLength={50}
        list="subjects"
      />
      <datalist id="subjects">
        {SUBJECTS.map(({ name }) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <Select
        label={t.level}
        name="level"
        defaultValue={course.level}
        placeholder={t.chooseLevel}
        options={LEVELS}
      />
      <div className={styles.short}>
        <Input
          label={t.icon}
          name="icon"
          hint={t.iconHint}
          defaultValue={course.icon ?? ''}
          required
          maxLength={16}
        />
      </div>
    </>
  );
}

// С какого урока начинать каждому классу. Пустой список — все начинают с первого
function StartPoints({ points, onChange, total }) {
  const { ui, fill } = useLocale();
  const t = ui.admin.course.startPoints;
  function edit(index, changes) {
    onChange(replaceAt(points, index, { ...points[index], ...changes }));
  }

  return (
    <fieldset className={styles.group}>
      <legend>{t.title}</legend>
      <p className={styles.soft}>{t.hint}</p>
      {points.map(({ label, lesson }, i) => (
        <div key={i} className={editorStyles.pair}>
          <Input
            label={fill(t.labelN, { n: i + 1 })}
            hideLabel
            placeholder={t.label}
            value={label}
            onChange={(event) => edit(i, { label: event.target.value })}
            required
            maxLength={50}
          />
          <Input
            label={fill(t.lessonN, { n: i + 1 })}
            hideLabel
            placeholder={t.lesson}
            type="number"
            min={1}
            max={total}
            value={lesson}
            onChange={(event) => edit(i, { lesson: event.target.value })}
            required
          />
          <Button
            variant="danger"
            aria-label={fill(t.remove, { n: i + 1 })}
            onClick={() => onChange(points.filter((point, index) => index !== i))}
          >
            ✕
          </Button>
        </div>
      ))}
      {points.length < MAX_POINTS && (
        <Button variant="plain" onClick={() => onChange([...points, { label: '', lesson: '' }])}>
          {t.add}
        </Button>
      )}
    </fieldset>
  );
}
