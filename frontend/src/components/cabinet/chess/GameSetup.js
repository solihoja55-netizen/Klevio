import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/context/LocaleContext';
import { BOTS } from '@/lib/chess/bot';
import styles from './Chess.module.css';
import { Choice, SIDES } from './Choice';

const MINUTES = [0, 5, 10];

// Что выбрать перед партией: соперника, цвет и время
export function GameSetup({ mode, party: { settings, changeSettings, start } }) {
  const { ui } = useLocale();
  const t = ui.cabinet.chessRoom;
  return (
    <div className={styles.panel}>
      {mode === 'bot' ? (
        <>
          <h2>{t.chooseBot}</h2>
          <div className={styles.bots} role="group" aria-label={t.chooseBot}>
            {BOTS.map(({ hero }, i) => (
              <button
                key={hero}
                type="button"
                className={styles.bot}
                aria-pressed={settings.bot === i}
                onClick={() => changeSettings({ bot: i })}
              >
                <span className={styles.face} style={HERO_THEMES[hero]}>
                  <Character hero={hero} decorative />
                </span>
                <span>
                  <strong>{ui.heroes[hero]}</strong>
                  <small>{t.levels[i]}</small>
                </span>
              </button>
            ))}
          </div>
          <Choice
            title={t.side}
            items={SIDES.map((side) => ({ value: side, text: t.sides[side] }))}
            value={settings.side}
            onChange={(side) => changeSettings({ side })}
          />
        </>
      ) : (
        <>
          <h2>{t.titles.friend}</h2>
          <p className={styles.soft}>{t.friendText}</p>
        </>
      )}
      <Choice
        title={t.time}
        items={MINUTES.map((minutes) => ({ value: minutes, text: t.minutes[minutes] }))}
        value={settings.minutes}
        onChange={(minutes) => changeSettings({ minutes })}
      />
      <Button onClick={start}>{t.play}</Button>
    </div>
  );
}
