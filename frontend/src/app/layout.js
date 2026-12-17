import { Nunito } from 'next/font/google';
import { EyeTracker } from '@/components/character/EyeTracker';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import ru from '@/locales/ru.json';
import '@/styles/globals.css';

// Next.js скачивает шрифт при сборке и отдаёт его с нашего сайта
const nunito = Nunito({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '700', '900'],
  variable: '--font-nunito',
});

export const metadata = {
  title: { default: ru.meta.title, template: '%s | Klevio' },
  description: ru.meta.description,
};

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

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: скрипт добавляет data-theme, которого не было в ответе сервера
    // data-scroll-behavior: при переходе на другую страницу прокрутка мгновенная
    <html
      lang="ru"
      className={nunito.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </AuthProvider>
        </ThemeProvider>
        <EyeTracker />
      </body>
    </html>
  );
}
