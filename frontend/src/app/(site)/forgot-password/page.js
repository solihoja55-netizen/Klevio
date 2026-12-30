import { ForgotForm } from '@/components/auth/ForgotForm';
import { titleOf } from '@/lib/dictionary';

export const generateMetadata = titleOf((ui) => ui.auth.forgot.title);

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}
