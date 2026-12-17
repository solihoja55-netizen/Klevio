import { Diamond } from '@/components/ui/Diamond';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './DiamondSum.module.css';

const t = ru.result.sum;

// Из чего сложились алмазы. Все числа посчитал сервер
export function DiamondSum({ attempt }) {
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
        {sign}
        {Math.abs(value)} <Diamond />
      </dd>
    </div>
  );
}
