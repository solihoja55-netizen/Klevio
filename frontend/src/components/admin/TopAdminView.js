'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Diamond } from '@/components/ui/Diamond';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import { Tabs } from './Tabs';
import topStyles from './TopAdminView.module.css';
import { UserRow } from './UserRow';

const t = ru.admin.top;
const PERIODS = Object.entries(t.periods).map(([name, text]) => ({ name, text }));

export function TopAdminView() {
  const [period, setPeriod] = useState('all');

  return (
    <>
      <div className={styles.head}>
        <h1>{t.title}</h1>
      </div>
      <Tabs label={t.period} tabs={PERIODS} value={period} onChange={setPeriod} />
      <Top key={period} period={period} />
      <p className={styles.soft}>{t.text}</p>
    </>
  );
}

function Top({ period }) {
  const state = useApi(`/admin/leaderboard?period=${period}`);

  return (
    <PageState state={state}>
      {(rows) =>
        rows.length === 0 ? (
          <EmptyState title={t.empty} />
        ) : (
          <>
            <ol className={topStyles.podium}>
              {rows.slice(0, 3).map(({ _id, place, name, hero, equipped, earned }) => (
                <li key={_id}>
                  <span className={topStyles.avatar}>
                    <UserAvatar hero={hero} equipped={equipped} />
                  </span>
                  <p>
                    <b>{place}</b>
                    <span>{name}</span>
                    <span>
                      {earned} <Diamond />
                      <span className="visually-hidden">{ru.header.diamonds}</span>
                    </span>
                  </p>
                </li>
              ))}
            </ol>
            <ul className={styles.list}>
              {rows.slice(3).map((row) => (
                <li key={row._id}>
                  <UserRow user={row} place={row.place} diamonds={row.earned} />
                </li>
              ))}
            </ul>
          </>
        )
      }
    </PageState>
  );
}
