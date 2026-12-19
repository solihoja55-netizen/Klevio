import { useSearchParams } from 'next/navigation';
import { useLocale } from '@/context/LocaleContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import styles from './Chess.module.css';
import { ChessGame } from './ChessGame';
import { ChessPuzzles } from './ChessPuzzles';

const TABS = ['lessons', 'bot', 'friend', 'puzzles'];

// «Учёба» в курсе шахмат: уроки, игра и задачи. children — лестница уроков.
// Партии хранятся отдельно от вкладок (useChessGame), поэтому не сбрасываются, когда их меняют
export function ChessRoom({ children }) {
  const { ui } = useLocale();
  const t = ui.cabinet.chessRoom;
  usePageTitle(ui.cabinet.nav.chess);
  // Вкладка хранится в адресе: ?tab=bot. Она останется после обновления страницы
  const wanted = useSearchParams().get('tab');
  const tab = TABS.includes(wanted) ? wanted : TABS[0];

  return (
    <>
      <div className={styles.tabs} role="group" aria-label={ui.cabinet.nav.chess}>
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.tab}
            aria-pressed={name === tab}
            onClick={() => window.history.replaceState(null, '', `?tab=${name}`)}
          >
            {t.tabs[name]}
          </button>
        ))}
      </div>
      {tab === 'lessons' ? (
        children
      ) : (
        <>
          <h1 className="visually-hidden">{t.titles[tab]}</h1>
          {tab === 'puzzles' ? <ChessPuzzles /> : <ChessGame key={tab} mode={tab} />}
        </>
      )}
    </>
  );
}
