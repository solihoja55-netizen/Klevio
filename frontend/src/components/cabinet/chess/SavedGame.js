import { Button } from '@/components/ui/Button';
import { SlowNote } from '@/components/ui/SlowNote';
import { useLocale } from '@/context/LocaleContext';
import styles from './Chess.module.css';

// Законченная партия: сохраняется, сохранена (и сколько алмазов за победу) или не получилось
export function SavedGame({ party: { game, saveError, saveGame } }) {
  const { ui, plural, getErrorText } = useLocale();
  const t = ui.chess;
  // Сдались до первого хода: сохранять нечего
  if (game.moves.length === 0) {
    return null;
  }
  if (saveError) {
    return (
      <div className={styles.saved}>
        <p role="alert">{getErrorText(saveError)}</p>
        <Button variant="plain" onClick={saveGame}>
          {ui.common.retry}
        </Button>
      </div>
    );
  }
  if (!game.saved) {
    return (
      <div className={styles.saved}>
        <p>{t.saving}</p>
        <SlowNote isWaiting />
      </div>
    );
  }
  return (
    <div className={styles.saved}>
      <p>{t.saved}</p>
      {game.saved.diamonds > 0 && (
        <p className={styles.good}>
          <bdi dir="ltr">+</bdi>
          {plural(game.saved.diamonds, ui.diamondCount)}
        </p>
      )}
    </div>
  );
}
