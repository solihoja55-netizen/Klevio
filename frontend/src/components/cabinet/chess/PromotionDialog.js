import { SIGNS } from '@/components/lesson/ChessBoard';
import { Dialog } from '@/components/ui/Dialog';
import { useLocale } from '@/context/LocaleContext';
import styles from './Chess.module.css';

const PIECES = ['q', 'r', 'b', 'n'];

// Пешка дошла до конца доски: ученик выбирает, кем она станет
export function PromotionDialog({ color, onPick, onClose }) {
  const { ui } = useLocale();
  return (
    <Dialog title={ui.cabinet.chessRoom.promotion} onClose={onClose}>
      <div className={styles.promotion}>
        {PIECES.map((kind) => (
          <button
            key={kind}
            type="button"
            className={color === 'w' ? styles.white : ''}
            aria-label={ui.lesson.pieces[kind]}
            onClick={() => onPick(kind)}
          >
            {`${SIGNS[kind]}\uFE0E`}
          </button>
        ))}
      </div>
    </Dialog>
  );
}
