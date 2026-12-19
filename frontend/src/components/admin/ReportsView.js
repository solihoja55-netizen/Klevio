'use client';

import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { downloadCsv } from '@/lib/csv';
import styles from './Admin.module.css';
import reportStyles from './ReportsView.module.css';
import { Tabs } from './Tabs';

const ROWS_ON_PAGE = 50;
// Значение ячейки: таблица и файл показывают одно и то же
function getValue(row, column, locale) {
  const { ui, formatDate, getName, formatLocation } = locale;
  if (column === 'status') {
    return ui.admin.statuses[row.status];
  }
  if (column === 'createdAt') {
    return formatDate(row.createdAt);
  }
  if (column === 'location') {
    return formatLocation(row);
  }
  if (column === 'title' || column === 'category') {
    return getName(row[column]) ?? '';
  }
  return row[column] ?? '';
}

export function ReportsView() {
  const { ui } = useLocale();
  const t = ui.admin.reports;
  const TABS = Object.entries(t.tabs).map(([name, text]) => ({ name, text }));
  const [name, setName] = useState('students');

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.reports}</h1>
      </div>
      <Tabs label={t.tabsLabel} tabs={TABS} value={name} onChange={setName} />
      <Report key={name} name={name} />
    </>
  );
}

function Report({ name }) {
  const locale = useLocale();
  const { ui, fill, plural } = locale;
  const t = ui.admin.reports;
  const state = useApi(`/admin/reports/${name}`);
  const columns = Object.keys(t.columns[name]);
  const headers = Object.values(t.columns[name]);

  function download(rows) {
    const today = new Date().toLocaleDateString('sv'); // 2026-12-18
    downloadCsv(`klevio-${name}-${today}.csv`, [
      headers,
      ...rows.map((row) => columns.map((column) => getValue(row, column, locale))),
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
                        <td key={column}>{getValue(row, column, locale)}</td>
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
