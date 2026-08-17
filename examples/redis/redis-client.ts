// 共享的 Redis 客户端工厂
// 从环境变量读取连接配置，避免在示例中硬编码 host/port/password。

import { createClient, type RedisClientType } from 'redis';

/**
 * 创建 Redis 客户端。
 * 环境变量：
 * - REDIS_URL：完整连接串（优先），如 redis://:pass@host:6379/0
 * - REDIS_HOST / REDIS_PORT / REDIS_PASSWORD：分项配置（兜底）
 */
export function createRedisClient(): RedisClientType {
  const url =
    process.env.REDIS_URL ??
    `redis://${process.env.REDIS_HOST ?? 'localhost'}:${
      process.env.REDIS_PORT ?? '6379'
    }`;

  const client: RedisClientType = createClient({
    url,
    password: process.env.REDIS_PASSWORD,
    socket: {
      // 有限重连，避免无限重试导致进程挂起
      reconnectStrategy: (retries) =>
        retries > 5
          ? new Error('Redis 重连次数超限')
          : Math.min(retries * 200, 2000),
    },
  });

  // 统一监听错误事件，防止未处理的 'error' 直接抛出使进程崩溃
  client.on('error', (err) => console.error('[redis] 客户端错误:', err));

  return client;
}
