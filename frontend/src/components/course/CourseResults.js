import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loader } from '@/components/ui/Loader';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import ru from '@/locales/ru.json';
import styles from './Catalog.module.css';
import { getCategoryHero } from './categoryHeroes';
import { CourseGrid } from './CourseGrid';

const t = ru.catalog;

// Курсы, найденные по названию. isAlone: подходящих разделов нет
export function CourseResults({ search, categories, isAlone }) {
  const settled = useDebounced(search);
  const { data, meta, error, isLoading, reload } = useApi(
    `/courses?search=${encodeURIComponent(settled)}`,
  );

  // Человек ещё печатает: старые курсы уже не подходят к новому слову
  if (isLoading || settled !== search) {
    return <Loader />;
  }
  if (error) {
    return <ErrorState text={error.message} onRetry={reload} />;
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
