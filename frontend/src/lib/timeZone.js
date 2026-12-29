// Часовой пояс браузера, например Asia/Tashkent. По нему сервер решает, когда у ученика новый день
function getTimeZone() {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return !timeZone || timeZone === 'Etc/Unknown' ? 'UTC' : timeZone;
}

// '/users/me/tasks' → '/users/me/tasks?tz=Asia%2FTashkent'
export function withTimeZone(path) {
  return `${path}?tz=${encodeURIComponent(getTimeZone())}`;
}
