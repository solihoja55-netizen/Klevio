import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { Panel } from './Panel';
import { QuestItem } from './QuestItem';
import styles from './QuestList.module.css';

// Гость видит, какими бывают задания. Своих у него нет, пока он не войдёт
export function QuestExample() {
  const { ui } = useLocale();
  const t = ui.quests;
  const { data } = useApi('/rewards/quests/example');
  if (!data) {
    return null;
  }
  return (
    <Panel title={t.example}>
      <p>{t.exampleText}</p>
      <ul className={styles.list}>
        {data.map((quest) => (
          <QuestItem key={quest._id} quest={quest} />
        ))}
      </ul>
    </Panel>
  );
}
