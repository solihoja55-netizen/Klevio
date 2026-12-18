import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCabinet } from '@/context/CabinetContext';
import { api } from '@/lib/api';
import ru from '@/locales/ru.json';

const t = ru.lesson.favorite;

export function FavoriteButton({ lessonId, initialIsFavorite }) {
  const { showToast } = useCabinet();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isSending, setIsSending] = useState(false);

  async function toggle() {
    setIsSending(true);
    try {
      await api(isFavorite ? 'DELETE' : 'PUT', `/lessons/${lessonId}/favorite`);
      setIsFavorite(!isFavorite);
      showToast(isFavorite ? t.removed : t.added);
    } catch (error) {
      showToast(error.message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Button variant="plain" onClick={toggle} disabled={isSending}>
      {isFavorite ? t.remove : t.add}
    </Button>
  );
}
