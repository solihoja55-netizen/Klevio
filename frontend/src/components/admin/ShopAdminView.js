'use client';

import { useState } from 'react';
import { ItemPicture } from '@/components/cabinet/ItemPicture';
import { PageState } from '@/components/cabinet/PageState';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';
import { useAction } from '@/hooks/useAction';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';
import styles from './Admin.module.css';
import { ErrorText, useConfirm } from './ConfirmDialog';
import { HeroIcon } from './HeroIcon';
import shopStyles from './ShopAdminView.module.css';
import { DRAWINGS } from './shopDrawings';

export function ShopAdminView() {
  const { ui } = useLocale();
  const t = ui.admin.shop;
  const state = useApi('/admin/shop-items?limit=50');

  return (
    <>
      <div className={styles.head}>
        <h1>{ui.admin.nav.shop}</h1>
        {state.data && <NewItem items={state.data} onChange={state.refresh} />}
      </div>
      <p className={styles.soft}>{t.text}</p>
      <PageState state={state}>
        {(items) =>
          items.length === 0 ? (
            <EmptyState title={t.empty} />
          ) : (
            <ul className={shopStyles.goods}>
              {items.map((item) => (
                <li key={item._id} className={shopStyles.item}>
                  <ShopItem item={item} onChange={state.refresh} />
                </li>
              ))}
            </ul>
          )
        }
      </PageState>
      <Purchases />
    </>
  );
}

function ShopItem({ item, onChange }) {
  const { ui, fill, getName } = useLocale();
  const t = ui.admin.shop;
  const { showToast } = useAdmin();
  const { isSending, error, run } = useAction();
  const { ask, dialog } = useConfirm();
  const [price, setPrice] = useState(String(item.price));

  async function save(changes, done) {
    const isSaved = await run(async () => {
      await api('PATCH', `/admin/shop-items/${item._id}`, changes);
      await onChange();
    });
    if (isSaved) {
      showToast(done);
    }
  }

  function askDelete() {
    ask({
      title: fill(t.deleteTitle, { name: getName(item.name) }),
      text: t.deleteText,
      confirmText: t.delete,
      async onConfirm() {
        await api('DELETE', `/admin/shop-items/${item._id}`);
        showToast(t.deleted);
        await onChange();
      },
    });
  }

  return (
    <>
      <span className={`${shopStyles.picture} ${item.isActive ? '' : shopStyles.off}`}>
        <ItemPicture item={item} />
      </span>
      <strong>{getName(item.name)}</strong>
      <span className={styles.soft}>
        {fill(t.sold, { count: item.soldCount })}
        {!item.isActive && ` · ${t.isOff}`}
      </span>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save({ price: Number(price) }, t.priceSaved);
        }}
      >
        <Input
          label={t.price}
          type="number"
          min={1}
          max={10000}
          step={1}
          required
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
        {price !== String(item.price) && (
          <Button type="submit" disabled={isSending}>
            {t.savePrice}
          </Button>
        )}
      </form>
      <ErrorText error={error} />
      <Button
        variant="plain"
        disabled={isSending}
        onClick={() => save({ isActive: !item.isActive }, item.isActive ? t.turnedOff : t.turnedOn)}
      >
        {item.isActive ? t.turnOff : t.turnOn}
      </Button>
      {item.soldCount === 0 && (
        <Button variant="danger" disabled={isSending} onClick={askDelete}>
          {t.delete}
        </Button>
      )}
      {dialog}
    </>
  );
}

// Новая вещь — это рисунок, который уже есть в коде сайта, но ещё не продаётся
function NewItem({ items, onChange }) {
  const { ui } = useLocale();
  const t = ui.admin.shop;
  const { showToast } = useAdmin();
  const { ask, dialog } = useConfirm();
  const free = DRAWINGS.filter(({ image }) => !items.some((item) => item.image === image));

  if (free.length === 0) {
    return null;
  }

  function open() {
    ask({
      title: t.new,
      text: t.newText,
      confirmText: t.add,
      async onConfirm({ image, name, price }) {
        const { type } = free.find((drawing) => drawing.image === image);
        await api('POST', '/admin/shop-items', { type, image, name, price: Number(price) });
        showToast(t.added);
        await onChange();
      },
      children: (
        <>
          <fieldset className={shopStyles.drawings}>
            <legend>{t.drawing}</legend>
            {free.map((drawing, i) => (
              <label key={drawing.image}>
                <input
                  type="radio"
                  name="image"
                  value={drawing.image}
                  required
                  aria-label={`${t.types[drawing.type]} ${i + 1}`}
                />
                <ItemPicture item={drawing} />
              </label>
            ))}
          </fieldset>
          <Input label={t.name} name="name" required minLength={2} maxLength={60} />
          <Input label={t.price} name="price" type="number" min={1} max={10000} step={1} required />
        </>
      ),
    });
  }

  return (
    <>
      <Button onClick={open}>{t.new}</Button>
      {dialog}
    </>
  );
}

function Purchases() {
  const { ui, formatDateTime, formatNumber, getName } = useLocale();
  const t = ui.admin.shop;
  const state = useApi('/admin/purchases');

  return (
    <section className={styles.panel}>
      <h2>{t.purchases}</h2>
      <PageState state={state}>
        {(purchases) =>
          purchases.length === 0 ? (
            <p className={styles.soft}>{t.noPurchases}</p>
          ) : (
            <ul className={shopStyles.purchases}>
              {purchases.map(({ _id, user, item, price, createdAt }) => (
                <li key={_id}>
                  <HeroIcon hero={user?.hero ?? 'book'} />
                  <span className={styles.itemText}>
                    <strong>{user?.name ?? ui.admin.submissions.noUser}</strong>
                    <span>
                      {getName(item?.name)}, {formatDateTime(createdAt)}
                    </span>
                  </span>
                  <b>
                    {formatNumber(price)} <Diamond />
                    <span className="visually-hidden">{ui.header.diamonds}</span>
                  </b>
                </li>
              ))}
            </ul>
          )
        }
      </PageState>
    </section>
  );
}
