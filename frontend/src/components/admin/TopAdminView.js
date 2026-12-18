'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Podium } from '@/components/top/Podium';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Select';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import { Tabs } from './Tabs';
import { UserRow } from './UserRow';

const t = ru.admin.top;
const SCOPES = Object.entries(t.scopes).map(([name, text]) => ({ name, text }));
const PERIODS = Object.entries(t.periods).map(([name, text]) => ({ name, text }));

export function TopAdminView() {
  const [scope, setScope] = useState('world');
  const [period, setPeriod] = useState('all');

  return (
    <>
      <div className={styles.head}>
        <h1>{t.title}</h1>
      </div>
      <Tabs label={ru.cabinet.top.scope} tabs={SCOPES} value={scope} onChange={setScope} />
      <Tabs label={t.period} tabs={PERIODS} value={period} onChange={setPeriod} />
      {scope === 'world' ? (
        <Top query={{ period }} />
      ) : (
        <LocalTop period={period} withRegion={scope === 'region'} />
      )}
      <p className={styles.soft}>{t.text}</p>
    </>
  );
}

// Топ страны или области. Пока ничего не выбрали, берём первые в списке
function LocalTop({ period, withRegion }) {
  const state = useApi('/locations');
  const [codes, setCodes] = useState({});

  return (
    <PageState state={state}>
      {(locations) => {
        const countries = withRegion
          ? locations.filter(({ regions }) => regions.length > 0)
          : locations;
        const country = countries.find(({ code }) => code === codes.country) ?? countries[0];
        const { regions } = country;
        const region = regions.find(({ code }) => code === codes.region) ?? regions[0];

        return (
          <>
            <div className={styles.filters}>
              <Select
                label={ru.auth.register.country}
                value={country.code}
                options={countries}
                onChange={(event) => setCodes({ country: event.target.value })}
              />
              {withRegion && (
                <Select
                  label={ru.auth.register.region}
                  value={region.code}
                  options={regions}
                  onChange={(event) => setCodes({ country: country.code, region: event.target.value })}
                />
              )}
            </div>
            <Top
              query={{ period, country: country.code, ...(withRegion && { region: region.code }) }}
            />
          </>
        );
      }}
    </PageState>
  );
}

function Top({ query }) {
  const state = useApi(`/admin/leaderboard?${new URLSearchParams(query)}`);

  return (
    <PageState state={state}>
      {(rows) =>
        rows.length === 0 ? (
          <EmptyState title={ru.cabinet.top.empty} />
        ) : (
          <>
            <Podium rows={rows.slice(0, 3)} />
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
