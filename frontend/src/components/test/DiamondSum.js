import { Diamond } from '@/components/ui/Diamond';
import { useLocale } from '@/context/LocaleContext';
import styles from './DiamondSum.module.css';

// Из чего сложились алмазы. Все числа посчитал сервер
export function DiamondSum({ attempt }) {
  const { ui, fill } = useLocale();
  const t = ui.result.sum;
  const { status, mistakes, maxDiamonds, diamonds, diamondsAdded } = attempt;
  const isPassed = status === 'passed';
  const alreadyHad = diamonds - diamondsAdded;

  return (
    <dl className={styles.sum}>
      <Row label={t.test} value={maxDiamonds} />
      <Row
        label={fill(isPassed ? t.mistakes : t.failed, { count: mistakes })}
        value={diamonds - maxDiamonds}
      />
      {alreadyHad > 0 && <Row label={t.before} value={-alreadyHad} />}
      <Row label={t.balance} value={diamondsAdded} />
    </dl>
  );
}

function Row({ label, value }) {
  let sign = '';
  if (value !== 0) {
    sign = value > 0 ? '+' : '−';
  }
  const colors = { '+': styles.plus, '−': styles.minus };

  return (
    <div className={styles.row}>
      <dt>{label}</dt>
      <dd className={`${styles.value} ${colors[sign] ?? ''}`}>
        {/* dir: знак всегда перед числом, даже в арабском */}
        <bdi dir="ltr">
          {sign}
          {Math.abs(value)}
        </bdi>{' '}
        <Diamond />
      </dd>
    </div>
  );
}
