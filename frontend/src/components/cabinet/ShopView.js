'use client';

import { useState } from 'react';
import { UserAvatar } from '@/components/character/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Diamond } from '@/components/ui/Diamond';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCabinet } from '@/context/CabinetContext';
import { useLocale } from '@/context/LocaleContext';
import { useShop } from '@/hooks/useShop';
import { ItemPicture } from './ItemPicture';
import { PageState } from './PageState';
import styles from './ShopView.module.css';

export function ShopView() {
  const { ui, fill, plural, formatNumber, getName, getErrorText } = useLocale();
  const t = ui.cabinet.shop;
  const { user, showToast } = useCabinet();
  const shop = useShop({ onError: (error) => showToast(getErrorText(error)) });
  const [fitting, setFitting] = useState({}); // что примеряют: { hat: товар }. Сервер об этом не знает
  const isFitting = Object.keys(fitting).length > 0;

  function isTried(item) {
    return fitting[item.type]?._id === item._id;
  }

  // Повторное нажатие снимает примерку
  function tryOn(item) {
    setFitting(({ [item.type]: old, ...rest }) =>
      old?._id === item._id ? rest : { ...rest, [item.type]: item },
    );
  }

  function stopFitting({ type }) {
    setFitting(({ [type]: _, ...rest }) => rest);
  }

  function buy(item) {
    shop.buy(item, () => {
      stopFitting(item);
      showToast(fill(t.bought, { name: getName(item.name) }));
    });
  }

  async function wear(item) {
    await shop.wear(item);
    stopFitting(item);
  }

  async function takeOff(item) {
    await shop.takeOff(item);
    stopFitting(item);
  }

  function renderAction(item) {
    const isBusy = shop.busyId !== null;
    if (shop.isWorn(item)) {
      return (
        <Button variant="plain" disabled={isBusy} onClick={() => takeOff(item)}>
          {t.takeOff}
        </Button>
      );
    }
    if (shop.isOwned(item)) {
      return (
        <Button variant="plain" disabled={isBusy} onClick={() => wear(item)}>
          {t.wear}
        </Button>
      );
    }
    const lack = item.price - user.diamonds.balance;
    if (lack > 0) {
      return <p className={styles.lack}>{plural(lack, t.lack)}</p>;
    }
    return (
      <Button disabled={isBusy} onClick={() => buy(item)}>
        {shop.busyId === item._id ? t.buying : t.buy}
      </Button>
    );
  }

  return (
    <>
      <h1>{ui.cabinet.nav.shop}</h1>
      <p className={styles.soft}>{t.text}</p>
      <PageState state={shop}>
        {(items) =>
          items.length === 0 ? (
            <EmptyState title={t.empty} text={t.emptyText} />
          ) : (
            <div className={styles.layout}>
              <div className={styles.mirror}>
                <span className={styles.portrait}>
                  <UserAvatar
                    hero={user.hero}
                    equipped={{ ...user.equipped, ...fitting }}
                    state={isFitting ? 'win' : 'idle'}
                  />
                </span>
                {isFitting && (
                  <Button variant="light" onClick={() => setFitting({})}>
                    {t.stop}
                  </Button>
                )}
              </div>
              <ul className={styles.goods}>
                {items.map((item) => (
                  <li key={item._id} className={styles.item}>
                    <button
                      type="button"
                      className={styles.picture}
                      aria-label={fill(t.try, { name: getName(item.name) })}
                      aria-pressed={isTried(item)}
                      onClick={() => tryOn(item)}
                    >
                      <ItemPicture item={item} />
                    </button>
                    <strong>{getName(item.name)}</strong>
                    <span className={styles.price}>
                      {shop.isOwned(item) ? (
                        t.owned
                      ) : (
                        <>
                          {formatNumber(item.price)} <Diamond />
                          <span className="visually-hidden">{ui.header.diamonds}</span>
                        </>
                      )}
                    </span>
                    {renderAction(item)}
                  </li>
                ))}
              </ul>
            </div>
          )
        }
      </PageState>
    </>
  );
}
