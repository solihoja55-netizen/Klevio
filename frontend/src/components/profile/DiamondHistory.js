import { Diamond } from '@/components/ui/Diamond';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { MoreButton } from '@/components/ui/MoreButton';
import { useLocale } from '@/context/LocaleContext';
import { usePages } from '@/hooks/usePages';
import styles from './DiamondHistory.module.css';

// «Тест: Английский алфавит» или просто «Ежедневная награда»
function getText({ reason, title }, locale) {
  const { ui, fill, getName } = locale;
  const t = ui.profile;
  return title ? fill(t.reasonsWithTitle[reason], { title: getName(title) }) : t.reasons[reason];
}

// path и emptyText другие, когда историю ученика смотрит админ
export function DiamondHistory({ path = '/users/me/diamonds', emptyText }) {
  const locale = useLocale();
  const { ui, getErrorText, formatDateTime, formatNumber } = locale;
  const t = ui.profile;
  const { data, error, reload, more } = usePages(path);

  if (error) {
    return <ErrorState text={getErrorText(error)} onRetry={reload} />;
  }
  if (!data) {
    return <Loader />;
  }
  if (data.length === 0) {
    return <p>{emptyText ?? t.historyEmpty}</p>;
  }
  return (
    <>
      <ul className={styles.list}>
        {data.map((item) => (
          <li key={item._id} className={styles.row}>
            <span className={styles.text}>
              {getText(item, locale)}
              <small>{formatDateTime(item.createdAt)}</small>
            </span>
            <b className={item.amount > 0 ? styles.plus : styles.minus}>
              {/* dir: знак всегда перед числом, даже в арабском */}
              <bdi dir="ltr">
                {item.amount > 0 ? '+' : '−'}
                {formatNumber(Math.abs(item.amount))}
              </bdi>{' '}
              <Diamond />
            </b>
          </li>
        ))}
      </ul>
      <MoreButton {...more} />
    </>
  );
}
