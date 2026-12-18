'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { MoreButton } from '@/components/ui/MoreButton';
import { useAdmin } from '@/context/AdminContext';
import { useDebounced } from '@/hooks/useDebounced';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { usePages } from '@/hooks/usePages';
import { plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import { Tabs } from './Tabs';
import { UserRow } from './UserRow';

const t = ru.admin.users;
const FILTERS = Object.entries(t.filters).map(([name, text]) => ({ name, text }));

export function UsersView() {
  const { isSuper } = useAdmin();
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());
  const [filter, setFilter] = useState('all');

  return (
    <>
      <div className={styles.head}>
        <h1>{ru.admin.nav.users}</h1>
      </div>
      <div className={styles.search}>
        <Input
          label={isSuper ? t.searchSuper : t.search}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={100}
        />
      </div>
      <Tabs label={t.filter} tabs={FILTERS} value={filter} onChange={setFilter} />
      <UserList key={`${filter}:${search}`} search={search} isOnline={filter === 'online'} />
    </>
  );
}

function UserList({ search, isOnline }) {
  const query = new URLSearchParams({
    role: 'user',
    limit: 20,
    online: isOnline,
    ...(search && { search }),
  });
  const state = usePages(`/admin/users?${query}`);
  useEveryMinute(state.refresh); // статусы меняются, пока страница открыта

  return (
    <PageState state={state}>
      {(users) =>
        users.length === 0 ? (
          <EmptyState title={search ? t.nothing : isOnline ? t.nobodyOnline : t.empty} />
        ) : (
          <>
            <p className={styles.soft}>{plural(state.meta.total, t.count)}</p>
            <ul className={styles.list}>
              {users.map((user) => (
                <li key={user._id}>
                  <UserRow user={user} />
                </li>
              ))}
            </ul>
            <MoreButton {...state.more} />
          </>
        )
      }
    </PageState>
  );
}
