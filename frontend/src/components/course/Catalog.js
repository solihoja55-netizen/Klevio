'use client';

import { useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { GuestSteps } from '@/components/layout/GuestSteps';
import { Input } from '@/components/ui/Input';
import { Loader } from '@/components/ui/Loader';
import { Section } from '@/components/ui/Section';
import { useApi } from '@/hooks/useApi';
import ru from '@/locales/ru.json';
import styles from './Catalog.module.css';
import { CategoryGrid } from './CategoryGrid';
import { CourseResults } from './CourseResults';

const t = ru.catalog;

export function Catalog() {
  const { data: categories, error, isLoading, reload } = useApi('/categories');

  return (
    <Section>
      <GuestSteps step={1} />
      <h1>{t.title}</h1>
      <p className={styles.text}>{t.text}</p>
      {isLoading && <Loader />}
      {error && <ErrorState text={error.message} onRetry={reload} />}
      {categories?.length === 0 && <EmptyState title={t.empty} text={t.emptyText} />}
      {categories?.length > 0 && <CatalogSearch categories={categories} />}
    </Section>
  );
}

// Разделы уже загружены, их фильтруем сразу. Курсы по названию ищет сервер
function CatalogSearch({ categories }) {
  const [query, setQuery] = useState('');
  const search = query.trim();
  const found = categories.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className={styles.search} role="search">
        <Input
          label={t.search}
          hideLabel
          type="search"
          placeholder={t.search}
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {found.length > 0 && <CategoryGrid categories={found} />}
      {search && (
        <CourseResults search={search} categories={categories} isAlone={found.length === 0} />
      )}
    </>
  );
}
