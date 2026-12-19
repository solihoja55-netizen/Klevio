import { ACCESSORIES } from '@/components/character/accessories';
import { Character } from '@/components/character/Character';
import { HERO_THEMES } from '@/components/character/heroThemes';
import { Section } from '@/components/ui/Section';
import { useLocale } from '@/context/LocaleContext';
import styles from './CharacterKit.module.css';

const STATES = ['idle', 'win', 'sad', 'talking'];

// Вещи сразу на всех трёх местах: видно, не мешают ли они друг другу
const SETS = [
  { hat: 'hat-crown', eyes: 'eyes-sun', neck: 'neck-medal' },
  { hat: 'hat-phones', eyes: 'eyes-round', neck: 'neck-bow' },
];

// hat-cap → { hat: 'hat-cap' }
function wearOne(code) {
  return { [code.split('-')[0]]: code };
}

export function CharacterKit() {
  const { ui } = useLocale();
  const t = ui.uiKit.characters;
  return (
    <Section>
      <h2>{t.title}</h2>
      <p>{t.text}</p>
      {Object.entries(HERO_THEMES).map(([hero, theme]) => (
        <article key={hero} data-hero={hero}>
          <h3>
            {ui.heroes[hero]} ({hero})
          </h3>
          <div className={styles.grid}>
            {STATES.map((state) => (
              <Tile key={state} theme={theme} label={t[state]} large>
                <Character hero={hero} state={state} />
              </Tile>
            ))}
          </div>
          <div className={styles.grid}>
            {Object.keys(ACCESSORIES).map((code) => (
              <Tile key={code} theme={theme} label={code}>
                <Character hero={hero} wear={wearOne(code)} />
              </Tile>
            ))}
            {SETS.map((wear) => (
              <Tile key={wear.hat} theme={theme} label={t.set}>
                <Character hero={hero} wear={wear} />
              </Tile>
            ))}
          </div>
        </article>
      ))}
    </Section>
  );
}

function Tile({ theme, label, large, children }) {
  return (
    <figure className={`${styles.tile} ${large ? styles.large : ''}`} style={theme}>
      {children}
      <figcaption>{label}</figcaption>
    </figure>
  );
}
