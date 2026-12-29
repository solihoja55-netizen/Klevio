'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { MoreButton } from '@/components/ui/MoreButton';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useDebounced } from '@/hooks/useDebounced';
import { useEveryMinute } from '@/hooks/useEveryMinute';
import { usePages } from '@/hooks/usePages';
import styles from './Admin.module.css';
import { Tabs } from './Tabs';
import { UserRow } from './UserRow';

export function UsersView() {
  const { ui } = useLocale();
  const t = ui.admin.users;
  const FILTERS = Object.entries(t.filters).map(([name, text]) => ({ name, text }));
  const { isSuper } = useAdmin();
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());
  const [filter, setFilter] = useState('all');

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.users}</h1>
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
      <UserList key={`${filter}:${search}`} search={search} filter={filter} />
    </>
  );
}

// filter: all, online или blocked
function UserList({ search, filter }) {
  const { ui, plural } = useLocale();
  const t = ui.admin.users;
  const query = new URLSearchParams({
    role: 'user',
    limit: 20,
    ...(filter !== 'all' && { [filter]: true }),
    ...(search && { search }),
  });
  const state = usePages(`/admin/users?${query}`);
  useEveryMinute(state.refresh); // статусы меняются, пока страница открыта

  return (
    <PageState state={state}>
      {(users) =>
        users.length === 0 ? (
          <EmptyState title={search ? t.nothing : t.nobody[filter]} />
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
