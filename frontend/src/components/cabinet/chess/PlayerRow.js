import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { BOTS } from '@/lib/chess/bot';
import styles from './Chess.module.css';
import { PlayerLine } from './PlayerLine';

function getPlayer({ color, mode, party, user }, locale) {
  const { ui } = locale;
  const t = ui.cabinet.chessRoom;
  if (mode === 'friend') {
    return color === 'w'
      ? { hero: 'book', name: ui.lesson.white }
      : { hero: 'robot', name: ui.lesson.black };
  }
  // Пока партия не началась, «Случайно» показываем как игру белыми
  const me = party.game?.me ?? (party.settings.side === 'b' ? 'b' : 'w');
  if (color === me) {
    return { hero: user.hero, name: t.you };
  }
  const { hero } = BOTS[party.settings.bot];
  return { hero, name: ui.heroes[hero] };
}

// Игрок в партии с компьютером или вдвоём на одном экране
export function PlayerRow({ color, mode, party }) {
  const locale = useLocale();
  const { user } = useCabinet();
  const { hero, name } = getPlayer({ color, mode, party, user }, locale);
  return (
    <PlayerLine
      color={color}
      chess={party.chess}
      face={
        <span className={styles.face} style={HERO_THEMES[hero]}>
          <Character hero={hero} decorative />
        </span>
      }
      name={name}
      left={party.game?.clock?.[color] ?? null}
      isOn={party.chess.turn() === color && !party.result}
    />
  );
}
