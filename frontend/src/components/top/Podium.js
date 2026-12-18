import { UserAvatar } from '@/components/character/UserAvatar';
import { Earned } from './Earned';
import styles from './Podium.module.css';

// Первые три места: в кабинете и в админ-панели.
// Высота и цвет ступеньки зависят от места, а не от номера в списке:
// при равных алмазах у двух людей одно место и одинаковые ступеньки
export function Podium({ rows, getName = (row) => row.name }) {
  return (
    <ol className={styles.podium}>
      {rows.map((row) => (
        <li key={row._id}>
          <span className={styles.winner}>
            <UserAvatar hero={row.hero} equipped={row.equipped} />
          </span>
          <span className={`${styles.step} ${styles[`place${row.place}`]}`}>
            <b>{row.place}</b>
            <span className={styles.name}>{getName(row)}</span>
            <span>
              <Earned count={row.earned} />
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
