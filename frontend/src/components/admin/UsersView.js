'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { MoreButton } from '@/components/ui/MoreButton';
import { useAdmin } from '@/context/AdminContext';
import { useDebounced } from '@/hooks/useDebounced';
import { usePages } from '@/hooks/usePages';
import { plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import { UserRow } from './UserRow';

const t = ru.admin.users;

export function UsersView() {
  const { isSuper } = useAdmin();
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());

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
      <UserList key={search} search={search} />
    </>
  );
}

function UserList({ search }) {
  const query = new URLSearchParams({ role: 'user', limit: 20, ...(search && { search }) });
  const state = usePages(`/admin/users?${query}`);

  return (
    <PageState state={state}>
      {(users) =>
        users.length === 0 ? (
          <EmptyState title={search ? t.nothing : t.empty} />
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
