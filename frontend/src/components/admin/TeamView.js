'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { useConfirm } from './ConfirmDialog';

const MIN_SEARCH = 2;

export function TeamView() {
  const { ui, fill } = useLocale();
  const t = ui.admin.team;
  const team = useApi('/admin/users?role=team&limit=50');
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());

  function askRole(user, role) {
    ask({
      title: fill(t.titles[role], { name: user.name }),
      text: t.texts[role],
      confirmText: t.confirm,
      async onConfirm() {
        await api('PATCH', `/admin/users/${user._id}/role`, { role });
        setText('');
        await team.refresh();
        showToast(t.done);
      },
    });
  }

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.team}</h1>
      </div>
      <PageState state={team}>
        {(users) => (
          <ul className={styles.list}>
            {users.map((user) => (
              <Person key={user._id} user={user}>
                {user.role === 'admin' ? (
                  <Button variant="danger" onClick={() => askRole(user, 'user')}>
                    {t.remove}
                  </Button>
                ) : (
                  <span className={styles.soft}>{t.protected}</span>
                )}
              </Person>
            ))}
          </ul>
        )}
      </PageState>
      <section className={styles.panel}>
        <h2>{t.add}</h2>
        <p className={styles.soft}>{t.addText}</p>
        <div className={styles.search}>
          <Input
            label={ui.admin.users.searchSuper}
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={100}
          />
        </div>
        {search.length >= MIN_SEARCH && (
          <Candidates key={search} search={search} onChoose={(user) => askRole(user, 'admin')} />
        )}
      </section>
      <section className={styles.panel}>
        <h2>{t.rights}</h2>
        <ul>
          {t.rightsList.map((right) => (
            <li key={right}>{right}</li>
          ))}
        </ul>
      </section>
      {dialog}
    </>
  );
}

function Person({ user, children }) {
  const { ui } = useLocale();
  return (
    <li className={styles.item}>
      <span className={styles.avatar}>
        <UserAvatar hero={user.hero} equipped={user.equipped} />
      </span>
      <span className={styles.itemText}>
        <strong>{user.name}</strong>
        <span>{user.email}</span>
      </span>
      {user.block && (
        <span className={`${styles.tag} ${styles.bad}`}>{ui.admin.users.blocked}</span>
      )}
      <span className={styles.tag}>{ui.admin.roles[user.role]}</span>
      {children}
    </li>
  );
}

function Candidates({ search, onChoose }) {
  const { ui } = useLocale();
  const t = ui.admin.team;
  const query = new URLSearchParams({ role: 'user', limit: 5, search });
  const state = useApi(`/admin/users?${query}`);

  return (
    <PageState state={state}>
      {(users) =>
        users.length === 0 ? (
          <p>{ui.admin.users.nothing}</p>
        ) : (
          <ul className={styles.list}>
            {users.map((user) => (
              <Person key={user._id} user={user}>
                <Button variant="plain" onClick={() => onChoose(user)}>
                  {t.make}
                </Button>
              </Person>
            ))}
          </ul>
        )
      }
    </PageState>
  );
}
