/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false, // не сообщаем, на чём сделан сайт
  // Не создавать AGENTS.md при каждом запуске
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
