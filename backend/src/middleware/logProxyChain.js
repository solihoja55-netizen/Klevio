import { env } from '../config/env.js';

// ВРЕМЕННО: помогает узнать число прокси на Render. После измерения файл удаляем,
// потому что хранить IP пользователей в логах не нужно
export function logProxyChain(req, res, next) {
  if (env.logProxyChain) {
    console.log(
      'Цепочка прокси:',
      JSON.stringify({
        xForwardedFor: req.get('X-Forwarded-For') ?? null,
        socket: req.socket.remoteAddress,
        hops: env.trustProxyHops,
        reqIp: req.ip,
      }),
    );
  }
  next();
}
