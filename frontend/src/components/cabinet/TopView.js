'use client';

import { useState } from 'react';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { EmptyState } from '@/components/ui/EmptyState';
import { MoreButton } from '@/components/ui/MoreButton';
import { useCabinet } from '@/context/CabinetContext';
import { usePages } from '@/hooks/usePages';
import { fill } from '@/lib/text';
import ru from '@/locales/ru.json';
import { getPlaceText } from './MyPlace';
import { PageState } from './PageState';
import styles from './TopView.module.css';

const t = ru.cabinet.top;
const SCOPES = ['world', 'country', 'region'];
const NEED_PROFILE = ['COUNTRY_REQUIRED', 'REGION_REQUIRED'];

export function TopView() {
  const [scope, setScope] = useState('world');

  return (
    <>
      <h1>{t.title}</h1>
      <div className={styles.tabs} role="group" aria-label={t.scope}>
        {SCOPES.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.tab}
            aria-pressed={name === scope}
            onClick={() => setScope(name)}
          >
            {t.scopes[name]}
          </button>
        ))}
      </div>
      <Top key={scope} scope={scope} />
    </>
  );
}

function Top({ scope }) {
  const state = usePages(`/leaderboard?scope=${scope}&limit=10`);

  // Это не поломка: в профиле не хватает данных или в стране нет областей
  if (NEED_PROFILE.includes(state.error?.code)) {
    return (
      <EmptyState title={state.error.message} text={t.profileText}>
        <Button href="/learn/profile">{t.toProfile}</Button>
      </EmptyState>
    );
  }
  if (state.error?.code === 'NO_REGIONS') {
    return <EmptyState title={state.error.message} />;
  }
  return (
    <PageState state={state}>
      {(rows) => (
        <div className={styles.top}>
          {rows.length === 0 ? (
            <EmptyState title={t.empty} />
          ) : (
            <>
              <Podium rows={rows.slice(0, 3)} />
              <ul className={styles.list}>
                {rows.slice(3).map((row) => (
                  <PlaceRow key={row._id} row={row} />
                ))}
              </ul>
              <MoreButton {...state.more} />
            </>
          )}
          <div className={styles.mine}>
            {state.meta.me?.place && <p>{fill(t.mine, { place: state.meta.me.place })}</p>}
            <p>{getPlaceText(state.meta.me)}</p>
          </div>
        </div>
      )}
    </PageState>
  );
}

// «Малика (вы)»
function Name({ row }) {
  const { user } = useCabinet();
  return row._id === user._id ? fill(t.you, { name: row.name }) : row.name;
}

function Earned({ count }) {
  return (
    <>
      {count} <Diamond />
      <span className="visually-hidden">{ru.header.diamonds}</span>
    </>
  );
}

// Высота и цвет ступеньки зависят от места, а не от номера в списке:
// при равных алмазах у двух людей одно место и одинаковые ступеньки
function Podium({ rows }) {
  return (
    <ol className={styles.podium}>
      {rows.map((row) => (
        <li key={row._id}>
          <span className={styles.winner}>
            <UserAvatar hero={row.hero} equipped={row.equipped} />
          </span>
          <span className={`${styles.step} ${styles[`place${row.place}`]}`}>
            <b>{row.place}</b>
            <span className={styles.name}>
              <Name row={row} />
            </span>
            <span>
              <Earned count={row.earned} />
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function PlaceRow({ row }) {
  const { user } = useCabinet();

  return (
    <li className={`${styles.row} ${row._id === user._id ? styles.me : ''}`}>
      <b className={styles.place}>{row.place}</b>
      <span className={styles.avatar}>
        <UserAvatar hero={row.hero} equipped={row.equipped} />
      </span>
      <span className={styles.rowName}>
        <Name row={row} />
      </span>
      <b className={styles.earned}>
        <Earned count={row.earned} />
      </b>
    </li>
  );
}
