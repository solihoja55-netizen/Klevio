'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AdminContext = createContext(null);
const TOAST_MS = 3500;

// Общее для всех страниц админ-панели: кто вошёл и короткие сообщения
export function AdminProvider({ user, children }) {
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
  return <AdminContext value={{ user, isSuper, toast, showToast }}>{children}</AdminContext>;
}

export function useAdmin() {
  return useContext(AdminContext);
}
