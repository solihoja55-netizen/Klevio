'use client';

import { PageState } from '@/components/cabinet/PageState';
import { getCategoryHero } from '@/components/course/categoryHeroes';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { ErrorText, useConfirm } from './ConfirmDialog';
import { HeroIcon } from './HeroIcon';

export function CategoriesView() {
  const { ui, fill, plural, getName } = useLocale();
  const t = ui.admin.categories;
  const state = useApi('/admin/categories');
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const moving = useAction();

  // index — нынешнее место, считая с 0. Сервер считает с 1, поэтому место выше — это index
  function moveUp({ _id }, index) {
    moving.run(async () => {
      await api('PUT', `/admin/categories/${_id}/position`, { position: index });
      await state.refresh();
    });
  }

  function rename({ _id, name }) {
    ask({
      title: t.renameTitle,
      text: t.renameText,
      confirmText: ui.admin.save,
      async onConfirm(values) {
        await api('PATCH', `/admin/categories/${_id}`, values);
        await state.refresh();
        showToast(t.saved);
      },
      children: (
        <Input label={t.name} name="name" defaultValue={name} required minLength={2} maxLength={60} />
      ),
    });
  }

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.categories}</h1>
      </div>
      <p className={styles.soft}>{t.text}</p>
      <ErrorText error={moving.error} />
      <PageState state={state}>
        {(categories) => (
          <ol className={styles.list}>
            {categories.map((category, index) => (
              <li key={category._id} className={styles.item}>
                <HeroIcon hero={getCategoryHero(category.slug)} />
                <span className={styles.itemText}>
                  <strong>{getName(category.name)}</strong>
                  <span>{plural(category.courseCount, ui.courseCount)}</span>
                </span>
                <span className={styles.row}>
                  <Button
                    variant="plain"
                    aria-label={fill(ui.admin.moveUp, { title: getName(category.name) })}
                    disabled={index === 0 || moving.isSending}
                    onClick={() => moveUp(category, index)}
                  >
                    ↑
                  </Button>
                  <Button variant="plain" onClick={() => rename(category)}>
                    {t.rename}
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        )}
      </PageState>
      {dialog}
    </>
  );
}
