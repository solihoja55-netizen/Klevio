import { Character } from '@/components/character/Character';
import styles from './ChessView.module.css';

// Доска, а рядом Гамбит с пояснением. children — что показать под его словами,
// state — настроение: win, sad. Без него он спокоен
export function PuzzleLayout({ board, state, message, children }) {
  return (
    <div className={styles.columns}>
      {board}
      <div className={styles.side}>
        <Character
          hero="queen"
          state={state || 'idle'}
          className={styles.hero}
          decorative
        />
        <div>
          <p className={styles.message} role="status">
            {message}
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}
