// Закрытый урок. Рядом всегда есть текст, поэтому программе чтения экрана замок не нужен
export function LockIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="6" y="14" width="20" height="15" rx="4" fill="#8fa3c4" />
      <path d="M10 14v-4a6 6 0 0112 0v4" stroke="#8fa3c4" strokeWidth="3.500" fill="none" />
    </svg>
  );
}
