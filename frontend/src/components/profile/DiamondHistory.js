import { Diamond } from '@/components/ui/Diamond';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { MoreButton } from '@/components/ui/MoreButton';
import { usePages } from '@/hooks/usePages';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './DiamondHistory.module.css';

const t = ru.profile;
const dates = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// «Тест: Английский алфавит» или просто «Ежедневная награда»
function getText({ reason, title }) {
  return title ? fill(t.reasonsWithTitle[reason], { title }) : t.reasons[reason];
}

// path и emptyText другие, когда историю ученика смотрит админ
export function DiamondHistory({ path = '/users/me/diamonds', emptyText = t.historyEmpty }) {
  const { data, error, reload, more } = usePages(path);

  if (error) {
    return <ErrorState text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  if (data.length === 0) {
    return <p>{emptyText}</p>;
  }
  return (
    <>
      <ul className={styles.list}>
        {data.map((item) => (
          <li key={item._id} className={styles.row}>
            <span className={styles.text}>
              {getText(item)}
              <small>{dates.format(new Date(item.createdAt))}</small>
            </span>
            <b className={item.amount > 0 ? styles.plus : styles.minus}>
              {item.amount > 0 ? '+' : '−'}
              {Math.abs(item.amount)} <Diamond />
            </b>
          </li>
        ))}
      </ul>
      <MoreButton {...more} />
    </>
  );
}
