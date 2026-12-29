import { Character } from '@/components/character/Character';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { getNextLevel, getSectionNumber } from '@/lib/levels';
import { hasFlag } from './Flag';
import styles from './NextSection.module.css';
import { StatusTag } from './StatusTag';

// Продолжение пути под последним уроком: следующий уровень того же языка.
// next — результат useNextLevel(course), isDone — последний урок этого курса пройден,
// children — функция: получает следующий курс вместе с уроками и рисует их
export function NextSection({ course, next, isDone, children }) {
  const { getErrorText } = useLocale();
  if (!hasFlag(course.track)) {
    return null;
  }
  const level = getNextLevel(course.level);
  if (!level) {
    return <FinishCard isDone={isDone} />;
  }
  if (next.error) {
    return <ErrorState text={getErrorText(next.error)} onRetry={next.reload} />;
  }
  if (next.isLoading) {
    return <Loader />;
  }
  if (next.data?.status !== 'published') {
    return <SoonCard track={course.track} level={level} title={next.data?.title} />;
  }
  return (
    <section className={styles.section}>
      <SectionTitle track={course.track} level={level} title={next.data.title} />
      <NextLessons id={next.data._id}>{children}</NextLessons>
    </section>
  );
}

// «Раздел 2 · A1 — Испанский · …». У скрытого курса названия нет: собираем его из словаря
function SectionTitle({ track, level, title }) {
  const { ui, fill, getName } = useLocale();
  const { tracks, languageLevels } = ui.category;
  return (
    <h2 className={styles.title}>
      {fill(ui.course.path.section, {
        number: getSectionNumber(level),
        level,
        title: title ? getName(title) : `${tracks[track].name} · ${languageLevels[level].name}`,
      })}
    </h2>
  );
}

function NextLessons({ id, children }) {
  const { getErrorText } = useLocale();
  const { data, error, reload } = useApi(`/courses/${id}`);
  if (error) {
    return <ErrorState text={getErrorText(error)} onRetry={reload} />;
  }
  return data ? children(data) : <Loader />;
}

function SoonCard({ track, level, title }) {
  const { ui } = useLocale();
  return (
    <section className={`${styles.section} ${styles.card}`}>
      <div>
        <SectionTitle track={track} level={level} title={title} />
        <p>{ui.course.soonClick}</p>
        <StatusTag isOpen={false} />
      </div>
    </section>
  );
}

// После C1 разделов нет. Поздравляем, только когда уровень действительно пройден
function FinishCard({ isDone }) {
  const { ui } = useLocale();
  const t = ui.course.path;
  return (
    <section className={`${styles.section} ${styles.card} ${isDone ? styles.done : ''}`}>
      <div>
        <h2 className={styles.title}>{isDone ? t.doneTitle : t.lastTitle}</h2>
        <p>{isDone ? t.doneText : t.lastText}</p>
      </div>
      <Character hero="queen" state={isDone ? 'win' : 'idle'} className={styles.hero} decorative />
    </section>
  );
}
