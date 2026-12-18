import { useCabinet } from '@/context/CabinetContext';
import { useTheme } from '@/context/ThemeContext';
import { api } from '@/lib/api';
import ru from '@/locales/ru.json';
import styles from './ThemePicker.module.css';

const THEMES = ['light', 'dark'];

// Тема меняется сразу, а в аккаунт сохраняется, чтобы на новом устройстве была такая же
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const { showToast } = useCabinet();

  async function choose(next) {
    setTheme(next);
    try {
      await api('PATCH', '/users/me', { theme: next });
    } catch {
      showToast(ru.profile.themeError);
    }
  }

  return (
    <div className={styles.themes} role="group" aria-label={ru.profile.theme}>
      {THEMES.map((name) => (
        <button
          key={name}
          type="button"
          className={styles.theme}
          aria-pressed={name === theme}
          onClick={() => choose(name)}
        >
          {ru.profile.themes[name]}
        </button>
      ))}
    </div>
  );
}
