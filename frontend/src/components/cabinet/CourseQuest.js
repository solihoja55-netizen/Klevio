import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { withTimeZone } from '@/lib/timeZone';
import { Panel } from './Panel';
import { QuestItem } from './QuestItem';
import styles from './QuestList.module.css';
import { TimeLeft } from './QuestList';

// Квест одного курса. Нужен в кабинете и на странице курса.
// Не загрузился или предложить нечего — блока нет: учиться это не мешает
export function CourseQuest({ courseId }) {
  const { ui } = useLocale();
  const t = ui.quests;
  const { data, refresh } = useApi(withTimeZone(`/courses/${courseId}/quest`));
  if (!data) {
    return null;
  }
  return (
    <Panel title={t.course}>
      <ul className={styles.list}>
        {data.quests.map((quest) => (
          <QuestItem key={quest._id} quest={quest} hidePlace />
        ))}
      </ul>
      <p className={styles.next}>{t.courseText}</p>
      <TimeLeft until={data.nextAt} onEnd={refresh} />
    </Panel>
  );
}
