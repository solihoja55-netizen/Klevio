'use client';

import { PageState } from '@/components/cabinet/PageState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { AchievementBadge } from './AchievementBadge';
import styles from './AchievementsView.module.css';
import { getTitle } from './getTitle';

export function AchievementsView() {
  const { ui } = useLocale();
  const t = ui.achievements;
  const state = useApi('/users/me/achievements');
  return (
    <>
      <h1>{ui.cabinet.nav.achievements}</h1>
      <p className={styles.lead}>{t.lead}</p>
      <PageState state={state}>
        {(items) => (
          <>
            <Total items={items} />
            {/* Группы идут в том же порядке, что и в настройках сервера */}
            {[...new Set(items.map(({ kind }) => kind))].map((kind) => (
              <section key={kind} className={styles.group}>
                <h2>{t.groups[kind]}</h2>
                <ul className={styles.list}>
                  {items
                    .filter((item) => item.kind === kind)
                    .map((item) => (
                      <Card key={item.key} item={item} />
                    ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </PageState>
    </>
  );
}

function Total({ items }) {
  const { ui, fill } = useLocale();
  const count = items.filter(({ receivedAt }) => receivedAt).length;
  const text = fill(ui.achievements.received, { count, total: items.length });
  return (
    <div className={styles.total}>
      <p>{text}</p>
      <ProgressBar percent={(count / items.length) * 100} label={text} />
    </div>
  );
}

function Card({ item }) {
  const locale = useLocale();
  const { ui, fill, plural, formatDate, formatNumber, formatPercent } = locale;
  const t = ui.achievements;
  const { metal, level, done, target, reward, receivedAt } = item;
  const show = level ? formatPercent : formatNumber; // у языков считаем проценты курса
  const progress = fill(t.progress, { done: show(done), total: show(target) });
  return (
    <li className={`${styles.card} ${receivedAt ? styles.received : ''}`}>
      <AchievementBadge item={item} isReceived={Boolean(receivedAt)} />
      <div className={styles.text}>
        <h3>{getTitle(item, locale)}</h3>
        <p className={styles.metal}>{t.metals[metal]}</p>
        {receivedAt ? (
          <p className={styles.date}>{fill(t.date, { date: formatDate(receivedAt) })}</p>
        ) : (
          <>
            <p>{progress}</p>
            <ProgressBar percent={(done / target) * 100} label={progress} />
            <p>{fill(ui.practice.reward, { diamonds: plural(reward, ui.diamondCount) })}</p>
          </>
        )}
      </div>
    </li>
  );
}
