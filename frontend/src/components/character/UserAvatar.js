import { Badge } from './Badge';
import { Character } from './Character';
import { BACKGROUNDS, FRAMES, LIMBS } from './decor';
import { getWear } from './getWear';
import styles from './UserAvatar.module.css';

// Портрет ученика: герой, вещи, рамка, фон и значок. Размер задаёт родитель.
// equipped — как в API: { hat: { image: 'hat-cap' }, frame: null, … }
export function UserAvatar({ hero, equipped, state }) {
  const frame = equipped?.frame?.image;
  const background = equipped?.background?.image;

  return (
    <span className={styles.avatar}>
      <span
        className={styles.circle}
        style={{
          borderColor: FRAMES[frame],
          background: BACKGROUNDS[background],
          '--limb': LIMBS[background],
        }}
      >
        <Character
          hero={hero}
          state={state}
          wear={getWear(equipped)}
          className={styles.hero}
          decorative
        />
      </span>
      <Badge code={equipped?.badge?.image} className={styles.badge} />
    </span>
  );
}
