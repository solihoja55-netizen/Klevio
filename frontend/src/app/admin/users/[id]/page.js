import { UserView } from '@/components/admin/UserView';

// Имя ученика поставит UserView, когда придёт ответ
export default async function AdminUserPage({ params }) {
  const { id } = await params;
  return <UserView key={id} id={id} />;
}
