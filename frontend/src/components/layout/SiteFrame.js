import { Footer } from './Footer';
import { Header } from './Header';

// Шапка и подвал сайта. В кабинете их нет, там своё меню
export function SiteFrame({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
