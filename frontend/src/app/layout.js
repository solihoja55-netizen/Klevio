import { Nunito } from 'next/font/google';
import { ActivitySignal } from '@/components/auth/ActivitySignal';
import { EyeTracker } from '@/components/character/EyeTracker';
import { AuthProvider } from '@/context/AuthContext';
import { LocaleChoiceProvider } from '@/context/LocaleChoiceContext';
import { LocaleProvider } from '@/context/LocaleContext';
import { StreakProvider } from '@/context/StreakContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { getDictionary, getLocale } from '@/lib/dictionary';
import { getDirection } from '@/lib/locales';
import '@/styles/globals.css';

// Next.js скачивает шрифт при сборке и отдаёт его с нашего сайта.
// subsets — что загрузить заранее. Букв, которых в Nunito нет, браузер возьмёт из системного шрифта (globals.css)
const nunito = Nunito({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '700', '900'],
  variable: '--font-nunito',
});

export async function generateMetadata() {
  const { meta } = await getDictionary();
  return {
    title: { default: meta.title, template: '%s | Klevio' },
    description: meta.description,
  };
}

// Выполняется до первой отрисовки, иначе тёмная тема мигала бы белым.
// Берёт сохранённый выбор, а если его нет, тему из настроек системы
const themeScript = `
  var theme;
  try { theme = localStorage.getItem('theme'); } catch (error) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
`;

export default async function RootLayout({ children }) {
  const { code, browser, isChosen } = await getLocale();

  return (
    // suppressHydrationWarning: скрипт добавляет data-theme, которого не было в ответе сервера
    // data-scroll-behavior: при переходе на другую страницу прокрутка мгновенная
    <html
      lang={code}
      dir={getDirection(code)}
      className={nunito.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LocaleProvider code={code} dictionary={await getDictionary()}>
          <ThemeProvider>
            <AuthProvider>
              <LocaleChoiceProvider browser={browser} isChosen={isChosen}>
                <StreakProvider>{children}</StreakProvider>
              </LocaleChoiceProvider>
              <ActivitySignal />
            </AuthProvider>
          </ThemeProvider>
        </LocaleProvider>
        <EyeTracker />
      </body>
    </html>
  );
}
