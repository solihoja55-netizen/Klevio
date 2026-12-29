import { useRef } from 'react';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useLocale } from '@/context/LocaleContext';
import { getCurrentSection } from '@/lib/sections';
import styles from './LessonSections.module.css';

// Цвета разделов из палитры героев: соседние не похожи друг на друга. Цвет текста идёт вместе
// с фоном, поэтому он читается в обеих темах. Разделов больше, чем цветов, — начинаем сначала
const COLORS = ['book', 'bulb', 'pig', 'flask', 'atom', 'calc', 'paint', 'queen'];

function getColor({ number }) {
  return HERO_THEMES[COLORS[(number - 1) % COLORS.length]];
}

// Разделы курса по классам. Открыт раздел с текущим уроком, остальные раскрывает нажатие:
// это умеет сам <details>. sections — результат splitSections, progress — если курс начат,
// children — функция: рисует уроки одного раздела
export function LessonSections({ sections, progress, children }) {
  const current = getCurrentSection(sections, progress);
  const getTitle = useSectionTitle();
  const items = useRef({}); // номер раздела → его <details>

  // Раскрывает раздел и прокручивает к нему. Фокус — на заголовок, чтобы с клавиатуры идти дальше
  function show(number) {
    const item = items.current[number];
    item.open = true;
    item.querySelector('summary').focus({ preventScroll: true });
    item.scrollIntoView();
  }

  return (
    <>
      {sections.length > 1 && (
        <SectionNav sections={sections} current={current} onChoose={show} />
      )}
      {sections.map((section) => (
        <details
          key={section.first}
          ref={(item) => {
            items.current[section.number] = item;
          }}
          className={styles.section}
          open={section === current}
        >
          <summary className={styles.head} style={getColor(section)}>
            <h3 className={styles.title}>{getTitle(section)}</h3>
            <SectionCount lessons={section.lessons} progress={progress} />
            <svg className={styles.arrow} viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3 6l5 5 5-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <div className={styles.body}>{children(section)}</div>
        </details>
      ))}
    </>
  );
}

// «Раздел 4 · 10 класс», а без класса — «Раздел 4»
function useSectionTitle() {
  const { ui, fill, getName } = useLocale();
  const t = ui.course.sections;
  return ({ number, label }) =>
    label ? fill(t.titled, { number, label: getName(label) }) : fill(t.plain, { number });
}

// Строка «7 · 8 · 9 · 10 · 11»: быстрый переход к разделу. Выделен раздел с текущим уроком
function SectionNav({ sections, current, onChoose }) {
  const { ui, getName } = useLocale();
  const getTitle = useSectionTitle();

  // Из «10 класс» и «1–4 класс» берём только числа. Название без числа в начале — целиком
  function getShort(section) {
    const range = section.label?.match(/^\d+([–-]\d+)?/)?.[0];
    if (range) {
      return <bdi dir="ltr">{range}</bdi>;
    }
    return section.label ? getName(section.label) : getTitle(section);
  }

  return (
    <nav className={styles.nav} aria-label={ui.course.sections.nav}>
      {sections.map((section) => (
        <button
          key={section.first}
          type="button"
          className={styles.jump}
          style={getColor(section)}
          aria-label={getTitle(section)}
          aria-current={section === current ? 'true' : undefined}
          onClick={() => onChoose(section.number)}
        >
          {getShort(section)}
        </button>
      ))}
    </nav>
  );
}

// Начатый курс: «3/11». До начала — просто «11 уроков»
function SectionCount({ lessons, progress }) {
  const { ui, fill, plural, formatNumber } = useLocale();
  if (!progress) {
    return <span className={styles.count}>{plural(lessons.length, ui.course.lessonCount)}</span>;
  }
  const done = lessons.filter(({ _id }) => progress.completedLessons.includes(_id)).length;
  const total = lessons.length;
  return (
    <span className={styles.count}>
      <bdi dir="ltr" aria-hidden="true">
        {done === total && '✓ '}
        {formatNumber(done)}/{formatNumber(total)}
      </bdi>
      <span className="visually-hidden">{fill(ui.course.progress, { done, total })}</span>
    </span>
  );
}
