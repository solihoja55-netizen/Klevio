import { ACCESSORIES } from '@/components/character/accessories';
import { Badge } from '@/components/character/Badge';
import { BACKGROUNDS, FRAMES } from '@/components/character/decor';
import styles from './ItemPicture.module.css';

// Как товар выглядит на витрине. image — код оформления или ссылка https на картинку
export function ItemPicture({ item: { type, image } }) {
  if (image.startsWith('https://')) {
    return <img src={image} alt="" className={styles.picture} loading="lazy" />;
  }
  if (type === 'frame') {
    return <span className={styles.circle} style={{ borderColor: FRAMES[image] }} />;
  }
  if (type === 'background') {
    return <span className={styles.circle} style={{ background: BACKGROUNDS[image] }} />;
  }
  if (type === 'badge') {
    return <Badge code={image} className={styles.picture} />;
  }
  return (
    // Наушники выше остальных вещей
    <svg
      viewBox={image === 'hat-phones' ? '-60 -50 120 110' : '-60 -50 120 72'}
      className={styles.thing}
      aria-hidden="true"
    >
      {ACCESSORIES[image]}
    </svg>
  );
}
