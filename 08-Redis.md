# 第 8 章：Redis

## 🎯 学习目标

- 掌握 Redis 核心数据结构
- 理解缓存设计模式
- 掌握 Redis 高级特性（Lua、Streams）
- 理解分布式锁和限流
- 掌握 Redis 集群和哨兵模式

---

## 1. Redis 简介

### 1.1 什么是 Redis

Redis（Remote Dictionary Server）是一个开源的内存键值存储系统，支持多种数据结构，常用于缓存、消息队列、会话管理等场景。

### 1.2 核心特点

- **内存存储**：数据存储在内存中，读写速度快
- **持久化**：支持 RDB 和 AOF 持久化
- **多种数据结构**：String、Hash、List、Set、ZSet、Stream 等
- **高可用**：支持主从复制、哨兵模式、集群模式
- **原子操作**：支持 Lua 脚本实现复杂原子操作

### 1.3 安装

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install redis-server

# macOS
brew install redis

# 启动 Redis
redis-server

# 连接 Redis
redis-cli

# Docker
docker run -d -p 6379:6379 redis
```

---

## 2. Node.js 连接 Redis

### 2.1 安装依赖

```bash
npm install redis
```

### 2.2 基本连接

```typescript
import { createClient } from 'redis';

// 创建客户端
const client = createClient({
  url: 'redis://localhost:6379',
});

// 连接
client.connect();

// 监听错误
client.on('error', (err) => console.error('Redis error:', err));

// 监听连接成功
client.on('connect', () => console.log('Connected to Redis'));

// 执行命令
await client.set('key', 'value');
const value = await client.get('key');
console.log(value); // 'value'

// 关闭连接
await client.quit();
```

---

## 3. 核心数据结构

### 3.1 String

```typescript
// 设置值
await client.set('name', 'Alice');
await client.set('age', '25');

// 获取值
const name = await client.get('name');
console.log(name); // 'Alice'

// 设置过期时间
await client.setEx('token', 3600, 'abc123');

// 原子递增
await client.incr('counter'); // 1
await client.incr('counter'); // 2

// 原子递减
await client.decr('counter'); // 1

// 递增指定值
await client.incrBy('counter', 10); // 11

// 获取字符串长度
const length = await client.strLen('name'); // 5

// 截取字符串
const substring = await client.getRange('name', 0, 2); // 'Ali'
```

### 3.2 Hash

```typescript
// 设置哈希字段
await client.hSet('user:1', 'name', 'Alice');
await client.hSet('user:1', 'age', '25');
await client.hSet('user:1', 'email', 'alice@example.com');

// 获取哈希字段
const name = await client.hGet('user:1', 'name'); // 'Alice'

// 获取所有字段和值
const user = await client.hGetAll('user:1');
// { name: 'Alice', age: '25', email: 'alice@example.com' }

// 获取所有字段
const fields = await client.hKeys('user:1'); // ['name', 'age', 'email']

// 获取所有值
const values = await client.hVals('user:1'); // ['Alice', '25', 'alice@example.com']

// 获取字段数量
const count = await client.hLen('user:1'); // 3

// 删除字段
await client.hDel('user:1', 'age');

// 检查字段是否存在
const exists = await client.hExists('user:1', 'age'); // false
```

### 3.3 List

```typescript
// 左侧插入
await client.lPush('tasks', 'task1');
await client.lPush('tasks', 'task2');

// 右侧插入
await client.rPush('tasks', 'task3');

// 获取列表长度
const length = await client.lLen('tasks'); // 3

// 获取列表元素（索引从 0 开始）
const task = await client.lIndex('tasks', 0); // 'task2'

// 获取列表范围
const tasks = await client.lRange('tasks', 0, -1); // ['task2', 'task1', 'task3']

// 左侧弹出
const leftTask = await client.lPop('tasks'); // 'task2'

// 右侧弹出
const rightTask = await client.rPop('tasks'); // 'task3'

// 阻塞弹出（等待新元素）
const blockedTask = await client.blPop('tasks', 0); // 阻塞直到有元素
```

### 3.4 Set

```typescript
// 添加元素
await client.sAdd('users', 'Alice');
await client.sAdd('users', 'Bob');
await client.sAdd('users', 'Charlie');

// 获取所有元素
const users = await client.sMembers('users'); // ['Alice', 'Bob', 'Charlie']

// 检查元素是否存在
const exists = await client.sIsMember('users', 'Alice'); // true

// 获取集合大小
const size = await client.sCard('users'); // 3

// 删除元素
await client.sRem('users', 'Charlie');

// 集合交集
await client.sAdd('admins', 'Alice');
await client.sAdd('admins', 'David');

const intersection = await client.sInter('users', 'admins'); // ['Alice']

// 集合并集
const union = await client.sUnion('users', 'admins'); // ['Alice', 'Bob', 'David']

// 集合差集
const diff = await client.sDiff('users', 'admins'); // ['Bob']
```

### 3.5 ZSet（有序集合）

```typescript
// 添加元素（带分数）
await client.zAdd('scores', { score: 95, value: 'Alice' });
await client.zAdd('scores', { score: 85, value: 'Bob' });
await client.zAdd('scores', { score: 90, value: 'Charlie' });

// 获取元素分数
const score = await client.zScore('scores', 'Alice'); // 95

// 获取排名（升序，从 0 开始）
const rank = await client.zRank('scores', 'Alice'); // 2

// 获取排名（降序）
const reverseRank = await client.zRevRank('scores', 'Alice'); // 0

// 获取范围内的元素（升序）
const lowScores = await client.zRange('scores', 0, 1); // ['Bob', 'Charlie']

// 获取范围内的元素（降序）
const highScores = await client.zRevRange('scores', 0, 1); // ['Alice', 'Charlie']

// 获取分数范围内的元素
const middleScores = await client.zRangeByScore('scores', 85, 92); // ['Bob', 'Charlie']

// 删除元素
await client.zRem('scores', 'Bob');

// 获取集合大小
const size = await client.zCard('scores'); // 2
```

### 3.6 Stream

```typescript
// 添加消息
await client.xAdd('orders', '*', { user: 'Alice', amount: '100' });
await client.xAdd('orders', '*', { user: 'Bob', amount: '200' });

// 读取消息（从指定 ID 开始）
const messages = await client.xRange('orders', '-', '+');
/*
[
  { id: '1640995200000-0', message: { user: 'Alice', amount: '100' } },
  { id: '1640995200001-0', message: { user: 'Bob', amount: '200' } }
]
*/

// 读取最新消息
const latest = await client.xRevRange('orders', '+', '-', { COUNT: 1 });

// 创建消费者组
await client.xGroupCreate('orders', 'group1', '0');

// 消费者读取消息
const consumerMessages = await client.xReadGroup('group1', 'consumer1', [
  { key: 'orders', id: '>' },
]);

// 确认消息
await client.xAck('orders', 'group1', ['1640995200000-0']);
```

---

## 4. 缓存设计模式

### 4.1 缓存穿透

```typescript
// 问题：查询不存在的数据，每次都查数据库

// 解决方案：缓存空值
async function getUserById(id: string) {
  const cacheKey = `user:${id}`;

  // 先查缓存
  const cachedUser = await client.get(cacheKey);

  if (cachedUser) {
    if (cachedUser === 'null') {
      return null; // 返回空值
    }
    return JSON.parse(cachedUser);
  }

  // 查数据库
  const user = await database.getUser(id);

  if (!user) {
    // 缓存空值，设置较短过期时间
    await client.setEx(cacheKey, 60, 'null');
    return null;
  }

  // 缓存用户数据
  await client.setEx(cacheKey, 3600, JSON.stringify(user));
  return user;
}
```

### 4.2 缓存击穿

```typescript
// 问题：热点数据过期，大量请求同时查数据库

// 解决方案：互斥锁
async function getUserByIdWithLock(id: string) {
  const cacheKey = `user:${id}`;
  const lockKey = `lock:user:${id}`;

  // 先查缓存
  const cachedUser = await client.get(cacheKey);
  if (cachedUser) {
    return JSON.parse(cachedUser);
  }

  // 获取锁
  const lock = await client.set(lockKey, '1', {
    NX: true,
    EX: 5, // 锁过期时间 5 秒
  });

  if (!lock) {
    // 等待其他进程缓存数据
    await new Promise((resolve) => setTimeout(resolve, 100));
    return getUserByIdWithLock(id);
  }

  try {
    // 查数据库
    const user = await database.getUser(id);

    if (user) {
      await client.setEx(cacheKey, 3600, JSON.stringify(user));
    }

    return user;
  } finally {
    // 释放锁
    await client.del(lockKey);
  }
}
```

### 4.3 缓存雪崩

```typescript
// 问题：大量缓存同时过期

// 解决方案：设置随机过期时间
async function cacheUser(user: User) {
  const cacheKey = `user:${user.id}`;
  // 设置 30 分钟到 60 分钟之间的随机过期时间
  const expireTime = 1800 + Math.floor(Math.random() * 1800);
  await client.setEx(cacheKey, expireTime, JSON.stringify(user));
}

// 解决方案：多级缓存
async function getUserByIdWithMultiCache(id: string) {
  const localCacheKey = `user:${id}`;

  // 先查本地缓存（进程内存）
  if (localCache.has(localCacheKey)) {
    return localCache.get(localCacheKey);
  }

  // 查 Redis 缓存
  const cachedUser = await client.get(localCacheKey);
  if (cachedUser) {
    localCache.set(localCacheKey, JSON.parse(cachedUser));
    return JSON.parse(cachedUser);
  }

  // 查数据库
  const user = await database.getUser(id);

  if (user) {
    // 写入 Redis
    await client.setEx(localCacheKey, 3600, JSON.stringify(user));
    // 写入本地缓存（设置较短过期时间）
    localCache.set(localCacheKey, user, 60);
  }

  return user;
}
```

---

## 5. Lua 脚本

### 5.1 基本语法

```typescript
// 执行 Lua 脚本
const script = `
  local key = KEYS[1]
  local value = ARGV[1]
  redis.call('SET', key, value)
  return redis.call('GET', key)
`;

const result = await client.eval(script, {
  keys: ['test'],
  args: ['hello'],
});

console.log(result); // 'hello'
```

### 5.2 原子操作

```typescript
// 原子增减操作
const incrementScript = `
  local key = KEYS[1]
  local delta = tonumber(ARGV[1])
  local current = tonumber(redis.call('GET', key) or '0')
  local new_value = current + delta
  
  if new_value < 0 then
    return -1
  end
  
  redis.call('SET', key, new_value)
  return new_value
`;

const result = await client.eval(incrementScript, {
  keys: ['counter'],
  args: ['5'],
});
```

### 5.3 限流脚本

```typescript
// 令牌桶限流
const rateLimitScript = `
  local key = KEYS[1]
  local max_tokens = tonumber(ARGV[1])
  local rate = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  
  local tokens = tonumber(redis.call('GET', key .. ':tokens') or max_tokens)
  local last_time = tonumber(redis.call('GET', key .. ':last_time') or '0')
  
  local elapsed = now - last_time
  local new_tokens = math.min(max_tokens, tokens + elapsed * rate)
  
  if new_tokens >= 1 then
    redis.call('SET', key .. ':tokens', new_tokens - 1)
    redis.call('SET', key .. ':last_time', now)
    return 1
  else
    redis.call('SET', key .. ':last_time', now)
    return 0
  end
`;

const allowed = await client.eval(rateLimitScript, {
  keys: ['rate:limit:user1'],
  args: ['10', '1', Date.now().toString()],
});

if (allowed === 1) {
  console.log('Request allowed');
} else {
  console.log('Rate limited');
}
```

---

## 6. 分布式锁

### 6.1 基本锁

```typescript
async function acquireLock(
  key: string,
  expireTime: number = 30000,
): Promise<boolean> {
  const result = await client.set(key, '1', {
    NX: true, // 只在键不存在时设置
    EX: expireTime, // 自动过期时间（毫秒）
  });

  return result === 'OK';
}

async function releaseLock(key: string): Promise<void> {
  await client.del(key);
}

// 使用锁
const lockKey = 'lock:order';

if (await acquireLock(lockKey)) {
  try {
    // 执行临界区代码
    await processOrder();
  } finally {
    await releaseLock(lockKey);
  }
} else {
  console.log('Lock already acquired');
}
```

### 6.2 带超时的锁

```typescript
async function acquireLockWithTimeout(
  key: string,
  expireTime: number = 30000,
  timeout: number = 10000,
): Promise<boolean> {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const result = await client.set(key, '1', {
      NX: true,
      EX: expireTime,
    });

    if (result === 'OK') {
      return true;
    }

    // 等待一段时间后重试
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return false;
}
```

### 6.3 Redlock

```typescript
// 连接多个 Redis 节点
const clients = [
  createClient({ url: 'redis://localhost:6379' }),
  createClient({ url: 'redis://localhost:6380' }),
  createClient({ url: 'redis://localhost:6381' }),
];

async function acquireRedlock(
  key: string,
  expireTime: number,
): Promise<boolean> {
  const quorum = Math.floor(clients.length / 2) + 1;
  let acquired = 0;

  for (const client of clients) {
    const result = await client.set(key, '1', {
      NX: true,
      EX: expireTime,
    });

    if (result === 'OK') {
      acquired++;
    }
  }

  return acquired >= quorum;
}
```

---

## 7. 限流

### 7.1 固定窗口限流

```typescript
async function isRateLimited(
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const currentWindow = Math.floor(Date.now() / windowMs);
  const cacheKey = `${key}:${currentWindow}`;

  const count = await client.incr(cacheKey);

  if (count === 1) {
    // 设置窗口过期时间
    await client.expire(cacheKey, windowMs / 1000);
  }

  return count > limit;
}

// 使用
const limited = await isRateLimited('user:123', 100, 60000); // 每分钟 100 次

if (limited) {
  console.log('Rate limited');
} else {
  console.log('Request allowed');
}
```

### 7.2 滑动窗口限流

```typescript
async function isSlidingWindowLimited(
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const now = Date.now();
  const windowStart = now - windowMs;

  // 使用 ZSet 存储请求时间戳
  await client.zAdd(key, { score: now, value: now.toString() });

  // 删除窗口外的请求
  await client.zRemRangeByScore(key, '-inf', windowStart);

  // 获取窗口内的请求数量
  const count = await client.zCard(key);

  // 设置过期时间
  await client.expire(key, windowMs / 1000 + 1);

  return count > limit;
}
```

### 7.3 令牌桶限流

```typescript
async function isTokenBucketLimited(
  key: string,
  maxTokens: number,
  rate: number, // 每秒生成的令牌数
): Promise<boolean> {
  const now = Date.now();
  const tokensKey = `${key}:tokens`;
  const lastTimeKey = `${key}:last_time`;

  // 获取当前令牌数和上次时间
  const [tokens, lastTime] = await Promise.all([
    client.get(tokensKey),
    client.get(lastTimeKey),
  ]);

  const currentTokens = parseFloat(tokens || maxTokens.toString());
  const lastTimestamp = parseInt(lastTime || '0');

  // 计算生成的新令牌数
  const elapsed = (now - lastTimestamp) / 1000;
  const newTokens = Math.min(maxTokens, currentTokens + elapsed * rate);

  if (newTokens >= 1) {
    // 消耗一个令牌
    await Promise.all([
      client.set(tokensKey, (newTokens - 1).toString()),
      client.set(lastTimeKey, now.toString()),
    ]);
    return false; // 允许请求
  } else {
    await client.set(lastTimeKey, now.toString());
    return true; // 拒绝请求
  }
}
```

---

## 8. 发布/订阅

```typescript
// 订阅者
const subscriber = createClient({ url: 'redis://localhost:6379' });
await subscriber.connect();

subscriber.subscribe('notifications', (message) => {
  console.log('Received notification:', message);
});

// 发布者
const publisher = createClient({ url: 'redis://localhost:6379' });
await publisher.connect();

await publisher.publish(
  'notifications',
  JSON.stringify({
    type: 'order_created',
    orderId: '123',
  }),
);
```

---

## 9. 持久化

### 9.1 RDB（快照）

```bash
# redis.conf 配置
save 60 1000  # 60 秒内有 1000 次修改则保存
save 300 10   # 300 秒内有 10 次修改则保存

# 手动保存
redis-cli SAVE
redis-cli BGSAVE
```

### 9.2 AOF（追加日志）

```bash
# redis.conf 配置
appendonly yes
appendfsync everysec  # 每秒同步一次
```

### 9.3 混合持久化

```bash
# redis.conf 配置（Redis 4.0+）
aof-use-rdb-preamble yes
```

---

## 10. 高可用

### 10.1 主从复制

```bash
# 从服务器配置
replicaof 192.168.1.1 6379
```

### 10.2 哨兵模式

```bash
# sentinel.conf
sentinel monitor mymaster 192.168.1.1 6379 2
sentinel down-after-milliseconds mymaster 30000
sentinel failover-timeout mymaster 180000
```

### 10.3 集群模式

```bash
# 创建集群
redis-cli --cluster create 192.168.1.1:6379 192.168.1.2:6379 ...
```

---

## 11. 最佳实践

### 11.1 缓存策略选择

| 策略          | 描述                           | 优点                       | 缺点             | 适用场景             |
| ------------- | ------------------------------ | -------------------------- | ---------------- | -------------------- |
| Cache Aside   | 应用先查缓存，未命中再查数据库 | 实现简单，缓存与数据库分离 | 数据可能不一致   | 读多写少的场景       |
| Write Through | 写操作同时写缓存和数据库       | 数据一致性高               | 写延迟增加       | 写操作重要的场景     |
| Write Behind  | 先写缓存，异步写数据库         | 写性能高                   | 可能丢失数据     | 允许短暂不一致的场景 |
| Read Through  | 缓存层负责加载数据             | 应用无需关心缓存           | 增加缓存层复杂度 | 第三方缓存中间件     |

**Cache Aside 模式实现：**

```typescript
async function getUserCacheAside(id: string) {
  const cacheKey = `user:${id}`;

  // 1. 先查缓存
  const cached = await client.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // 2. 缓存未命中，查数据库
  const user = await database.getUser(id);

  if (user) {
    // 3. 写入缓存
    await client.setEx(cacheKey, 3600, JSON.stringify(user));
  }

  return user;
}
```

### 11.2 缓存穿透/击穿/雪崩解决方案汇总

| 问题     | 原因             | 解决方案                       | 实现复杂度 |
| -------- | ---------------- | ------------------------------ | ---------- |
| 缓存穿透 | 查询不存在的数据 | 缓存空值 + 布隆过滤器          | 低/高      |
| 缓存击穿 | 热点数据过期     | 互斥锁 + 永不过期              | 中         |
| 缓存雪崩 | 大量缓存同时过期 | 随机过期 + 多级缓存 + 熔断降级 | 中         |

**综合解决方案示例：**

```typescript
async function robustGet(key: string, fetchFn: () => Promise<any>) {
  // 1. 查缓存
  const cached = await client.get(key);

  if (cached !== null) {
    if (cached === '::NULL::') return null;
    return JSON.parse(cached);
  }

  // 2. 获取分布式锁（防止击穿）
  const lockKey = `lock:${key}`;
  const locked = await client.set(lockKey, '1', { NX: true, EX: 5 });

  if (!locked) {
    // 等待重试
    await new Promise((r) => setTimeout(r, 50));
    return robustGet(key, fetchFn);
  }

  try {
    // 3. 查数据源
    const data = await fetchFn();

    // 4. 写入缓存（随机过期防止雪崩）
    const expireTime = 1800 + Math.floor(Math.random() * 1800);

    if (data === null || data === undefined) {
      await client.setEx(key, 60, '::NULL::');
    } else {
      await client.setEx(key, expireTime, JSON.stringify(data));
    }

    return data;
  } finally {
    await client.del(lockKey);
  }
}
```

### 11.3 Redis 持久化选择

| 特性     | RDB                | AOF               |
| -------- | ------------------ | ----------------- |
| 工作方式 | 定时快照           | 追加写日志        |
| 数据丢失 | 可能丢失数分钟数据 | 最多丢失 1 秒数据 |
| 文件大小 | 小（压缩二进制）   | 大（所有写命令）  |
| 恢复速度 | 快                 | 慢                |
| 性能影响 | 低                 | 中                |
| 数据安全 | 较差               | 较好              |
| 适用场景 | 备份、冷恢复       | 数据安全要求高    |

**推荐配置：**

```bash
# 混合持久化（Redis 4.0+ 推荐）
# 结合 RDB 和 AOF 的优点
appendonly yes
appendfsync everysec          # 每秒同步（性能与安全平衡）
aof-use-rdb-preamble yes      # AOF 重写时使用 RDB 格式

# RDB 配置（可选额外配置）
save 900 1                    # 15分钟内有1次修改则保存
save 300 10                   # 5分钟内有10次修改则保存
save 60 10000                 # 1分钟内有10000次修改则保存
```

> 💡 **提示**：生产环境建议开启混合持久化，兼顾数据安全和恢复速度。定期备份 RDB 文件到异地存储。

### 11.4 分布式锁使用注意事项

**原子性保证：**

```typescript
// ❌ 不推荐：非原子操作
async function acquireLockBad(key: string) {
  const exists = await client.exists(key);
  if (!exists) {
    await client.set(key, 'locked');
  }
}

// ✅ 推荐：原子操作
async function acquireLock(key: string, identifier: string, timeout: number) {
  const result = await client.set(key, identifier, {
    NX: true,
    PX: timeout,
  });
  return result === 'OK';
}
```

**锁的续期机制：**

```typescript
const lockTimers = new Map<string, NodeJS.Timeout>();

async function acquireLockWithRenewal(
  key: string,
  identifier: string,
  timeout: number = 30000,
) {
  const acquired = await acquireLock(key, identifier, timeout);
  if (!acquired) return false;

  // 启动续期定时器
  const renewalInterval = timeout / 3;
  const timer = setInterval(async () => {
    const currentValue = await client.get(key);
    if (currentValue === identifier) {
      await client.pexpire(key, timeout);
    } else {
      clearInterval(timer);
    }
  }, renewalInterval);

  lockTimers.set(key, timer);
  return true;
}

// 释放锁时清除定时器
async function releaseLock(key: string, identifier: string) {
  const timer = lockTimers.get(key);
  if (timer) {
    clearInterval(timer);
    lockTimers.delete(key);
  }

  // 使用 Lua 脚本保证原子性删除
  const script = `
    if redis.call('GET', KEYS[1]) == ARGV[1] then
      return redis.call('DEL', KEYS[1])
    end
    return 0
  `;
  await client.eval(script, { keys: [key], args: [identifier] });
}
```

**超时处理：**

> ⚠️ **注意**：锁的超时时间应大于业务执行时间。建议实现看门狗机制自动续期，防止业务未完成锁就过期。

### 11.5 内存管理建议

**maxmemory 配置：**

```bash
# redis.conf
maxmemory 2gb
maxmemory-policy allkeys-lru
```

**淘汰策略选择：**

| 策略            | 描述                       | 适用场景             |
| --------------- | -------------------------- | -------------------- |
| noeviction      | 不淘汰，写入报错           | 不允许丢失数据的场景 |
| allkeys-lru     | 淘汰最近最少使用的 key     | 通用缓存场景         |
| allkeys-lfu     | 淘汰最不经常使用的 key     | 访问频率差异大       |
| volatile-lru    | 只淘汰设置了过期时间的 key | 混合持久化场景       |
| volatile-lfu    | 只淘汰设置了过期时间的 key | 需要保留重要数据     |
| volatile-random | 随机淘汰带过期时间的 key   | 简单场景             |
| volatile-ttl    | 淘汰剩余存活时间最短的 key | TTL 敏感数据         |

**内存监控：**

```typescript
async function monitorMemory() {
  const info = await client.info('memory');
  const usedMemory = parseInt(info.match(/used_memory:(\d+)/)[1]);
  const maxMemory = parseInt(info.match(/maxmemory:(\d+)/)[1]);
  const usagePercent = (usedMemory / maxMemory) * 100;

  if (usagePercent > 80) {
    console.warn(`Redis memory usage: ${usagePercent.toFixed(2)}%`);
  }
}
```

> 💡 **提示**：建议设置 maxmemory 为物理内存的 50%-70%，预留足够内存给操作系统和其他进程。定期监控内存使用情况，及时调整策略。

---

## 12. 常见错误

### 12.1 缓存与数据库不一致

```typescript
// 错误：先更新数据库再删除缓存（可能导致不一致）
async function updateUser(user: User) {
  await database.update(user);
  await client.del(`user:${user.id}`);
}

// 正确：先删除缓存再更新数据库
async function updateUserOptimized(user: User) {
  await client.del(`user:${user.id}`);
  await database.update(user);
}

// 更好：使用双删策略
async function updateUserDoubleDelete(user: User) {
  await client.del(`user:${user.id}`);
  await database.update(user);

  // 延迟删除，防止并发问题
  setTimeout(async () => {
    await client.del(`user:${user.id}`);
  }, 500);
}
```

### 12.2 内存溢出

```typescript
// 错误：无限增长的缓存
async function cacheData(key: string, data: any) {
  await client.set(key, JSON.stringify(data));
}

// 正确：设置过期时间
async function cacheDataWithExpire(key: string, data: any, expireTime: number) {
  await client.setEx(key, expireTime, JSON.stringify(data));
}

// 正确：使用 LRU 淘汰策略
// redis.conf 配置
// maxmemory 1gb
// maxmemory-policy allkeys-lru
```

---

## 13. 面试题

### Q1: Redis 支持哪些数据结构？

**A**: String、Hash、List、Set、ZSet、Stream、Bitmap、HyperLogLog、GEO 等。

### Q2: 什么是缓存穿透、缓存击穿、缓存雪崩？如何解决？

**A**:

- 缓存穿透：查询不存在的数据 → 缓存空值
- 缓存击穿：热点数据过期 → 互斥锁
- 缓存雪崩：大量缓存同时过期 → 随机过期时间、多级缓存

### Q3: 如何实现分布式锁？

**A**: 使用 Redis 的 SET NX EX 命令，配合 Lua 脚本保证原子性。可以使用 Redlock 算法提高可靠性。

### Q4: Redis 持久化有几种方式？

**A**: RDB（快照）和 AOF（追加日志），Redis 4.0+ 支持混合持久化。

---

## 📚 推荐资源

- [Redis 官方文档](https://redis.io/docs/)
- [Redis 中文文档](https://redis.io/docs/getting-started/)
- [Redis Lua 脚本](https://redis.io/docs/interact/programmability/lua-scripts/)

---

## 🔗 下一章

[09-消息队列.md](./09-消息队列.md)
