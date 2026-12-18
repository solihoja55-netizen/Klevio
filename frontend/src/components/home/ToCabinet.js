'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getHome } from '@/lib/safePath';

// Кто уже вошёл, с главной сразу попадает в кабинет, а админ в админ-панель. Сама ничего не показывает
export function ToCabinet() {
  const { user, status } = useAuth();
  const home = getHome(user);
  const router = useRouter();

  useEffect(() => {
    if (status === 'user') {
      router.replace(home);
    }
  }, [status, home, router]);

  return null;
}
