import { Dialog } from '@/components/ui/Dialog';
import { useLocale } from '@/context/LocaleContext';
import { ChessPiece } from './ChessPiece';
import styles from './PromotionDialog.module.css';

const PIECES = ['q', 'r', 'b', 'n'];

// Пешка дошла до конца доски: ученик выбирает, кем она станет
export function PromotionDialog({ color, onPick, onClose }) {
  const { ui } = useLocale();
  return (
    <Dialog title={ui.cabinet.chessRoom.promotion} onClose={onClose}>
      <div className={styles.list}>
        {PIECES.map((kind) => (
          <button
            key={kind}
            type="button"
            aria-label={ui.lesson.pieces[kind]}
            onClick={() => onPick(kind)}
          >
            <ChessPiece kind={kind} className={color === 'w' ? 'whitePiece' : 'blackPiece'} />
          </button>
        ))}
      </div>
    </Dialog>
  );
}
