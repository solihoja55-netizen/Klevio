import { ResetForm } from '@/components/auth/ResetForm';
import { getDictionary } from '@/lib/dictionary';

// referrer: адрес с токеном не должен попасть на другие сайты
export async function generateMetadata() {
  const ui = await getDictionary();
  return { title: ui.auth.reset.title, referrer: 'no-referrer' };
}

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;
  return <ResetForm token={typeof token === 'string' ? token : ''} />;
}
