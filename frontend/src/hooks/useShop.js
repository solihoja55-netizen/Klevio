import { useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { api } from '@/lib/api';

// Товары, покупки и то, что надето.
// busyId — товар, для которого сейчас идёт запрос: в это время все кнопки выключены
export function useShop({ onError }) {
  const { user, updateUser } = useAuth();
  const items = useApi('/shop/items?limit=50');
  const purchases = useApi('/users/me/purchases');
  const [busyId, setBusyId] = useState(null);
  // State меняется только к следующей отрисовке, а второе нажатие может успеть раньше.
  // Если бы и оно дошло до сервера, тот не продал бы товар второй раз
  const isBusy = useRef(false);

  async function run(item, work) {
    if (isBusy.current) {
      return;
    }
    isBusy.current = true;
    setBusyId(item._id);
    try {
      await work();
    } catch (error) {
      onError(error.message);
      purchases.refresh(); // товар могли купить в другой вкладке
    } finally {
      isBusy.current = false;
      setBusyId(null);
    }
  }

  // itemId: null — снять
  async function putOn(type, itemId, changes = {}) {
    const { data: equipped } = await api('PUT', '/users/me/equipment', { [type]: itemId });
    updateUser({ ...user, ...changes, equipped });
  }

  function buy(item, onBought) {
    return run(item, async () => {
      const { data } = await api('POST', `/shop/items/${item._id}/buy`);
      // Покупка уже прошла: показываем новый баланс, даже если надеть не получится
      updateUser({ ...user, diamonds: data.diamonds });
      await purchases.refresh();
      onBought();
      await putOn(item.type, item._id, { diamonds: data.diamonds });
    });
  }

  const owned = purchases.data?.map(({ item }) => item) ?? [];
  const onSale = items.data ?? [];
  const isReady = items.data && purchases.data;
  return {
    // Купленное остаётся на странице, даже если товар больше не продают
    data: isReady
      ? [...onSale, ...owned.filter(({ _id }) => !onSale.some((item) => item._id === _id))]
      : null,
    error: items.error ?? purchases.error,
    reload() {
      items.reload();
      purchases.reload();
    },
    isOwned: (item) => owned.some(({ _id }) => _id === item._id),
    isWorn: (item) => user.equipped[item.type]?._id === item._id,
    busyId,
    buy,
    wear: (item) => run(item, () => putOn(item.type, item._id)),
    takeOff: (item) => run(item, () => putOn(item.type, null)),
  };
}
