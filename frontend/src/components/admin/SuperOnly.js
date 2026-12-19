'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import { useAdmin } from '@/context/AdminContext';
import { useLocale } from '@/context/LocaleContext';

// Страница только для superAdmin. Данные всё равно защищает сервер,
// а здесь показываем понятный текст вместо ошибки
export function SuperOnly({ children }) {
  const { ui } = useLocale();
  const { isSuper } = useAdmin();
  return isSuper ? children : <EmptyState titleAs="h1" title={ui.admin.superOnly} />;
}
