// Redis 缓存设计模式示例（TypeScript）
// 运行：npx tsx examples/redis/cache-patterns.ts
// 前置：本地 Redis 运行中，或通过环境变量指定连接

import type { RedisClientType } from 'redis';
import { createRedisClient } from './redis-client';

interface User {
  id: number;
  name: string;
  age: number;
}

// 模拟数据库
const database = {
  users: {
    1: { id: 1, name: '张三', age: 25 },
    2: { id: 2, name: '李四', age: 30 },
    3: { id: 3, name: '王五', age: 35 },
  } as Record<string, User>,

  async getUser(id: string): Promise<User | null> {
    console.log(`从数据库查询用户 ${id}`);
    await new Promise((r) => setTimeout(r, 1000)); // 模拟查询延迟
    return this.users[id] ?? null;
  },

  async updateUser(id: string, data: Partial<User>): Promise<User | null> {
    console.log(`更新数据库用户 ${id}`);
    if (this.users[id]) {
      this.users[id] = { ...this.users[id], ...data };
      return this.users[id];
    }
    return null;
  },
};

const CACHE_TTL = 3600; // 秒
const NULL_PLACEHOLDER = 'NULL';

// 1. Cache-Aside（旁路缓存）：先读缓存，未命中回源并回填
async function getUserWithCache(
  client: RedisClientType,
  id: string,
): Promise<User | null> {
  const cacheKey = `user:${id}`;

  const cached = await client.get(cacheKey);
  if (cached) {
    console.log(`从缓存读取用户 ${id}`);
    return JSON.parse(cached) as User;
  }

  const user = await database.getUser(id);
  if (user) {
    await client.set(cacheKey, JSON.stringify(user), { EX: CACHE_TTL });
    console.log(`将用户 ${id} 写入缓存`);
  }
  return user;
}

// 2. 更新时删除缓存（先更库，再删缓存）：比“更新缓存”更不易产生脏数据
async function updateUserWithCache(
  client: RedisClientType,
  id: string,
  data: Partial<User>,
): Promise<User | null> {
  const updated = await database.updateUser(id, data);
  if (updated) {
    await client.del(`user:${id}`);
    console.log(`删除用户 ${id} 的缓存`);
  }
  return updated;
}

// 3. 缓存穿透：对不存在的数据也缓存空值（短 TTL），拦截无效查询
async function getUserPreventPenetration(
  client: RedisClientType,
  id: string,
): Promise<User | null> {
  const cacheKey = `user:${id}`;

  const cached = await client.get(cacheKey);
  if (cached !== null) {
    return cached === NULL_PLACEHOLDER ? null : (JSON.parse(cached) as User);
  }

  const user = await database.getUser(id);
  if (user) {
    await client.set(cacheKey, JSON.stringify(user), { EX: CACHE_TTL });
  } else {
    // 空值缓存 TTL 要短，避免长期占用且能较快感知数据出现
    await client.set(cacheKey, NULL_PLACEHOLDER, { EX: 60 });
    console.log(`缓存空对象 user:${id}`);
  }
  return user;
}

// 4. 缓存击穿：热点 key 失效瞬间，用分布式锁保证只有一个请求回源
// 改进点：将原来的“递归重试”改为带最大次数与超时的循环，避免栈溢出与无限等待
async function getUserPreventBreakdown(
  client: RedisClientType,
  id: string,
  maxRetries = 5,
): Promise<User | null> {
  const cacheKey = `user:${id}`;
  const lockKey = `lock:user:${id}`;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const cached = await client.get(cacheKey);
    if (cached !== null) {
      return cached === NULL_PLACEHOLDER ? null : (JSON.parse(cached) as User);
    }

    // SET NX EX：原子获取带自动过期的锁，防止持锁进程崩溃导致死锁
    const locked = await client.set(lockKey, '1', { NX: true, EX: 5 });
    if (locked) {
      try {
        const user = await database.getUser(id);
        await client.set(
          cacheKey,
          user ? JSON.stringify(user) : NULL_PLACEHOLDER,
          { EX: user ? CACHE_TTL : 60 },
        );
        return user;
      } finally {
        await client.del(lockKey);
      }
    }

    // 未拿到锁：短暂退避后重试读缓存（此时通常已被持锁者回填）
    console.log(`未获取到锁，等待重试（${attempt + 1}/${maxRetries}）`);
    await new Promise((r) => setTimeout(r, 100));
  }

  throw new Error(`获取用户 ${id} 超过最大重试次数`);
}

// 5. 缓存雪崩：TTL 叠加随机抖动，避免大量 key 同时过期打垮数据库
async function setCacheWithJitter(
  client: RedisClientType,
  key: string,
  value: unknown,
): Promise<void> {
  const ttl = CACHE_TTL + Math.floor(Math.random() * CACHE_TTL);
  await client.set(key, JSON.stringify(value), { EX: ttl });
  console.log(`设置缓存 ${key}，TTL: ${ttl} 秒`);
}

async function main(): Promise<void> {
  const client = createRedisClient();
  try {
    await client.connect();
    console.log('Redis 连接成功');

    console.log('\n--- Cache-Aside ---');
    await getUserWithCache(client, '1'); // 回源
    await getUserWithCache(client, '1'); // 命中缓存

    console.log('\n--- 更新删除缓存 ---');
    await updateUserWithCache(client, '1', { age: 26 });
    await getUserWithCache(client, '1'); // 回源新数据

    console.log('\n--- 缓存穿透 ---');
    await getUserPreventPenetration(client, '999'); // 不存在
    await getUserPreventPenetration(client, '999'); // 命中空值缓存

    console.log('\n--- 缓存击穿 ---');
    await getUserPreventBreakdown(client, '2');
    await getUserPreventBreakdown(client, '2');

    console.log('\n--- 缓存雪崩（TTL 抖动） ---');
    await setCacheWithJitter(client, 'hot:user:3', database.users['3']);

    console.log('\n所有缓存模式测试完成!');
  } catch (err) {
    console.error('测试失败:', err);
    process.exitCode = 1;
  } finally {
    await client.quit();
    console.log('Redis 连接已关闭');
  }
}

main();
