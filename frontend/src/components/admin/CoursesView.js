'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageState } from '@/components/cabinet/PageState';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { MoreButton } from '@/components/ui/MoreButton';
import { Select } from '@/components/ui/Select';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import { usePages } from '@/hooks/usePages';
import { api } from '@/lib/api';
import { readCourseFilter, saveCourseFilter } from '@/lib/courseFilter';
import styles from './Admin.module.css';
import { useConfirm } from './ConfirmDialog';
import { FilterSelect } from './FilterSelect';
import { HeroIcon } from './HeroIcon';
import { StatusTag } from './StatusTag';

const DEFAULT_ICON = '📘';
export function CoursesView() {
  const { ui, getName, findNames } = useLocale();
  const t = ui.admin.courses;
  const STATUSES = Object.entries(ui.admin.statuses).map(([code, name]) => ({ code, name }));
  const categories = useApi('/admin/categories');
  // Панель рисуется только в браузере, поэтому хранилище можно читать сразу
  const [filter, setFilter] = useState(() => ({ search: '', ...readCourseFilter() }));
  const search = useDebounced(filter.search.trim());

  const query = new URLSearchParams({ limit: 20 });
  for (const [key, value] of Object.entries({ ...filter, search })) {
    if (value) {
      query.set(key, value);
    }
  }
  // Название могли набрать и на языке страницы
  for (const name of search ? findNames(search) : []) {
    query.append('names', name);
  }

  function change(event) {
    const { name, value } = event.target;
    const next = { ...filter, [name]: value };
    setFilter(next);
    saveCourseFilter(next);
  }

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.courses}</h1>
        <NewCourse categories={categories.data ?? []} />
      </div>
      <PageState state={categories}>
        {(list) => (
          <>
            <div className={styles.filters}>
              <Input
                label={t.search}
                name="search"
                type="search"
                value={filter.search}
                onChange={change}
                placeholder={t.searchPlaceholder}
                maxLength={100}
              />
              <FilterSelect
                label={t.category}
                name="category"
                value={filter.category}
                onChange={change}
                all={t.allCategories}
                options={list.map(({ slug, name }) => ({ code: slug, name: getName(name) }))}
              />
              <FilterSelect
                label={t.status}
                name="status"
                value={filter.status}
                onChange={change}
                all={t.anyStatus}
                options={STATUSES}
              />
            </div>
            {/* key: для другого фильтра список начинается заново */}
            <CourseList key={String(query)} query={query} categories={list} />
          </>
        )}
      </PageState>
    </>
  );
}

function CourseList({ query, categories }) {
  const { ui, plural } = useLocale();
  const t = ui.admin.courses;
  const state = usePages(`/admin/courses?${query}`);

  return (
    <PageState state={state}>
      {(courses) =>
        courses.length === 0 ? (
          <EmptyState title={t.nothing} text={t.nothingText} />
        ) : (
          <>
            <p className={styles.soft}>{plural(state.meta.total, ui.courseCount)}</p>
            <ul className={styles.list}>
              {courses.map((course) => (
                <li key={course._id}>
                  <CourseRow
                    course={course}
                    category={categories.find(({ _id }) => _id === course.categoryId)}
                  />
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

function CourseRow({ course, category }) {
  const { ui, plural, getName } = useLocale();
  const t = ui.admin.courses;
  return (
    <Link href={`/admin/courses/${course._id}`} className={styles.item}>
      <HeroIcon hero={getCategoryHero(category?.slug)}>{course.icon ?? course.level}</HeroIcon>
      <span className={styles.itemText}>
        <strong>{getName(course.title)}</strong>
        <span>
          {getName(category?.name)} ·{' '}
          {course.lessonCount > 0 ? plural(course.lessonCount, ui.course.lessonCount) : t.noLessons}
        </span>
      </span>
      <StatusTag status={course.status} />
    </Link>
  );
}

function NewCourse({ categories }) {
  const { ui, getName } = useLocale();
  const t = ui.admin.courses;
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const router = useRouter();

  async function create({ title, categoryId }) {
    const { data } = await api('POST', '/admin/courses', {
      title,
      categoryId,
      icon: DEFAULT_ICON,
      level: 'beginner',
    });
    showToast(t.created);
    router.push(`/admin/courses/${data._id}`);
  }

  function open() {
    ask({
      title: t.new,
      text: t.newText,
      confirmText: t.create,
      onConfirm: create,
      children: (
        <>
          <Input label={t.name} name="title" required minLength={2} maxLength={100} />
          <Select
            label={t.category}
            name="categoryId"
            required
            defaultValue=""
            placeholder={t.chooseCategory}
            options={categories.map(({ _id, name }) => ({ code: _id, name: getName(name) }))}
          />
        </>
      ),
    });
  }

  return (
    <>
      <Button onClick={open} disabled={categories.length === 0}>
        {t.new}
      </Button>
      {dialog}
    </>
  );
}
