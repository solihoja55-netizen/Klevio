import { Diamond } from '@/components/ui/Diamond';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Tag } from '@/components/ui/Tag';
import { useLocale } from '@/context/LocaleContext';
import { NavIcon } from './navIcons';
import styles from './QuestItem.module.css';

// Значок по виду задания: слова, уроки, остальное — тесты и задачи
function getIcon(text) {
  if (['words', 'correctLanguage', 'review', 'reviewCourse'].includes(text)) {
    return 'words';
  }
  const isLesson = ['lessons', 'lessonsIt', 'courses', 'newCategory', 'streak'].includes(text);
  return isLesson ? 'learn' : 'tasks';
}

// Одно задание: текст, полоска и награда. Сколько сделано, считает сервер.
// hidePlace: название курса уже видно рядом
export function QuestItem({ quest, hidePlace }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.quests;
  const { text, target, done, reward, isDone, place } = quest;

  return (
    <li className={styles.quest}>
      <NavIcon name={getIcon(text)} className={styles.icon} />
      <div className={styles.body}>
        <div className={styles.head}>
          <span className={styles.title}>
            {fill(t.texts[text], { count: target })}
            {place && !hidePlace && (
              <small>
                <bdi>{getName(place)}</bdi>
              </small>
            )}
          </span>
          <Reward amount={reward} isDone={isDone} />
        </div>
        <div className={styles.progress}>
          <ProgressBar
            percent={Math.round((done / target) * 100)}
            label={fill(t.progress, { done, total: target })}
          />
          <span className={styles.count} aria-hidden="true" dir="ltr">
            {fill('{done}/{target}', { done, target })}
          </span>
        </div>
      </div>
    </li>
  );
}

// «+3 алмаза», а у выполненного ещё и метка «Готово»
export function Reward({ amount, isDone }) {
  const { ui, formatNumber } = useLocale();
  return (
    <span className={styles.reward}>
      {isDone && <Tag tone="ok">{ui.cabinet.tasks.done}</Tag>}
      <b>
        <bdi dir="ltr">+{formatNumber(amount)}</bdi> <Diamond />
        <span className="visually-hidden">{ui.header.diamonds}</span>
      </b>
    </span>
  );
}
