import { useSearchParams } from 'next/navigation';
import { usePageTitle } from '@/hooks/usePageTitle';
import ru from '@/locales/ru.json';
import styles from './Chess.module.css';
import { ChessGame } from './ChessGame';
import { ChessPuzzles } from './ChessPuzzles';

const t = ru.cabinet.chessRoom;
const TABS = ['lessons', 'bot', 'friend', 'puzzles'];

// «Учёба» в курсе шахмат: уроки, игра и задачи. children — лестница уроков.
// Партии хранятся отдельно от вкладок (useChessGame), поэтому не сбрасываются, когда их меняют
export function ChessRoom({ children }) {
  usePageTitle(ru.cabinet.nav.chess);
  // Вкладка хранится в адресе: ?tab=bot. Она останется после обновления страницы
  const wanted = useSearchParams().get('tab');
  const tab = TABS.includes(wanted) ? wanted : TABS[0];

  return (
    <>
      <div className={styles.tabs} role="group" aria-label={ru.cabinet.nav.chess}>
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
