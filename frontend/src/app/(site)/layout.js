import { SiteFrame } from '@/components/layout/SiteFrame';

// Страницы для всех: главная, каталог, вход и регистрация
export default function SiteLayout({ children }) {
  return <SiteFrame>{children}</SiteFrame>;
}
