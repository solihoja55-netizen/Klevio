'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useApi } from '@/hooks/useApi';

const AdminContext = createContext(null);
const TOAST_MS = 3500;

// Общее для всех страниц админ-панели: кто вошёл, сколько работ ждёт проверки и короткие сообщения
export function AdminProvider({ user, children }) {
  const { data: counts, refresh: refreshCounts } = useApi('/admin/submissions/counts');
  const [toast, setToast] = useState(null);
  const showToast = useCallback((text) => setToast({ text }), []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  // Прячет лишние кнопки. Настоящая проверка прав на сервере
  const isSuper = user.role === 'superAdmin';
  return (
    <AdminContext value={{ user, isSuper, counts, refreshCounts, toast, showToast }}>
      {children}
    </AdminContext>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
