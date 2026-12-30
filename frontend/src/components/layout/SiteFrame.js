import { EmailBanner } from '@/components/auth/EmailBanner';
import { Footer } from './Footer';
import { Header } from './Header';

// Шапка и подвал сайта. В кабинете их нет, там своё меню
export function SiteFrame({ children }) {
  return (
    <>
      <Header />
      <EmailBanner />
      <main>{children}</main>
      <Footer />
    </>
  );
}
