'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useApi } from '@/hooks/useApi';
import { downloadCsv } from '@/lib/csv';
import { formatDate } from '@/lib/dates';
import { fill, plural } from '@/lib/text';
import ru from '@/locales/ru.json';
import styles from './Admin.module.css';
import reportStyles from './ReportsView.module.css';
import { Tabs } from './Tabs';

const t = ru.admin.reports;
const ROWS_ON_PAGE = 50;
const TABS = Object.entries(t.tabs).map(([name, text]) => ({ name, text }));

// Значение ячейки: таблица и файл показывают одно и то же
function getValue(row, column) {
  if (column === 'status') {
    return ru.admin.statuses[row.status];
  }
  if (column === 'createdAt') {
    return formatDate(row.createdAt);
  }
  return row[column] ?? '';
}

export function ReportsView() {
  const [name, setName] = useState('students');

  return (
    <>
      <div className={styles.head}>
        <h1>{ru.admin.nav.reports}</h1>
      </div>
      <Tabs label={t.tabsLabel} tabs={TABS} value={name} onChange={setName} />
      <Report key={name} name={name} />
    </>
  );
}

function Report({ name }) {
  const state = useApi(`/admin/reports/${name}`);
  const columns = Object.keys(t.columns[name]);
  const headers = Object.values(t.columns[name]);

  function download(rows) {
    const today = new Date().toLocaleDateString('sv'); // 2026-12-18
    downloadCsv(`klevio-${name}-${today}.csv`, [
      headers,
      ...rows.map((row) => columns.map((column) => getValue(row, column))),
    ]);
  }

  return (
    <PageState state={state}>
      {(rows) =>
        rows.length === 0 ? (
          <EmptyState title={t.empty} />
        ) : (
          <>
            <div className={reportStyles.top}>
              <p className={styles.soft}>
                {plural(rows.length, t.rows)}
                {rows.length > ROWS_ON_PAGE && `. ${fill(t.firstRows, { count: ROWS_ON_PAGE })}`}
                {state.meta.isCut && `. ${t.isCut}`}
              </p>
              <Button onClick={() => download(rows)}>{t.download}</Button>
            </div>
            {/* tabIndex: таблицу шире экрана можно прокрутить и с клавиатуры */}
            <div
              className={`${styles.panel} ${reportStyles.scroll}`}
              role="region"
              aria-label={t.tabs[name]}
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    {headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, ROWS_ON_PAGE).map((row) => (
                    <tr key={row._id}>
                      {columns.map((column) => (
                        <td key={column}>{getValue(row, column)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      }
    </PageState>
  );
}
