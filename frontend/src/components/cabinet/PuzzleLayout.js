import { Character } from '@/components/character/Character';
import styles from './ChessView.module.css';

// Доска, а рядом Гамбит с пояснением. children — что показать под его словами
export function PuzzleLayout({ board, isSolved, message, children }) {
  return (
    <div className={styles.columns}>
      {board}
      <div className={styles.side}>
        <Character
          hero="queen"
          state={isSolved ? 'win' : 'idle'}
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
