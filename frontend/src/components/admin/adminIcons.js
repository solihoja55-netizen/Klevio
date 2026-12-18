// Значки меню из макета
const PATHS = {
  overview: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 010 7M18 14c3 1 4 3 4 7',
  submissions: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',
  courses: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  categories: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  top: 'M4 20v-7h5v7M9 20V5h6v15M15 20v-10h5v10M2 20h20',
  shop: 'M4 9h16l-1 11H5zM8 9a4 4 0 018 0',
  reports: 'M5 3h10l4 4v14H5zM9 17v-4M12 17v-7M15 17v-3',
  team: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
  log: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',
};

export function AdminIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={PATHS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
