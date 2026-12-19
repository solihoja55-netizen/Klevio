import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import styles from './Catalog.module.css';
import { getCategoryHero } from './categoryHeroes';
import { CourseGrid } from './CourseGrid';

// Курсы, найденные по названию. isAlone: подходящих разделов нет
export function CourseResults({ search, categories, isAlone }) {
  const { ui, getErrorText, findNames } = useLocale();
  const t = ui.catalog;
  const settled = useDebounced(search);
  // В базе названия на русском, поэтому вместе со словом отправляем подходящие названия
  const query = new URLSearchParams([
    ['search', settled],
    ...findNames(settled).map((name) => ['names', name]),
  ]);
  const { data, meta, error, isLoading, reload } = useApi(`/courses?${query}`);

  // Человек ещё печатает: старые курсы уже не подходят к новому слову
  if (isLoading || settled !== search) {
    return <Loader />;
  }
  if (error) {
    return <ErrorState text={getErrorText(error)} onRetry={reload} />;
  }
  if (data.length === 0) {
    return isAlone && <EmptyState title={t.nothing} text={t.nothingText} />;
  }

  function getHero(course) {
    return getCategoryHero(categories.find(({ _id }) => _id === course.categoryId)?.slug);
  }

  return (
    <div className={styles.results}>
      <h2>{t.courses}</h2>
      <CourseGrid courses={data} total={meta.total} getHero={getHero} />
    </div>
  );
}
