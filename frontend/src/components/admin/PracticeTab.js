import { useLocale } from '@/context/LocaleContext';
import styles from './Admin.module.css';
import editorStyles from './LessonEditor.module.css';

// Какие задачи предлагать в уроке после теста. Ни одной темы — кнопки «Ещё задачи» нет.
// Список тем присылает сервер: новая тема появится здесь сама
export function PracticeTab({ draft: { practice }, change, topics }) {
  const { ui } = useLocale();
  const t = ui.admin.lesson.practice;

  function toggle(topic) {
    change({
      practice: practice.includes(topic)
        ? practice.filter((item) => item !== topic)
        : [...practice, topic],
    });
  }

  return (
    <>
      <p className={styles.soft}>{t.hint}</p>
      {Object.entries(topics).map(([subject, names]) => (
        <fieldset key={subject} className={editorStyles.topics}>
          <legend>{t.subjects[subject]}</legend>
          {names.map((topic) => (
            <label key={topic}>
              <input type="checkbox" checked={practice.includes(topic)} onChange={() => toggle(topic)} />
              <span>{t.topics[topic] ?? topic}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </>
  );
}
