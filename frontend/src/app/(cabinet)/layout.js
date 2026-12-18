import { CabinetShell } from '@/components/cabinet/CabinetShell';

// Кабинет ученика: меню остаётся на месте, меняется только страница
export default function CabinetLayout({ children }) {
  return <CabinetShell>{children}</CabinetShell>;
}
