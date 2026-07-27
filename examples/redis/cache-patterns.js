// Redis 缓存设计模式示例

const redis = require('redis');

const client = redis.createClient({
  host: 'localhost',
  port: 6379
});

// 模拟数据库
const database = {
  users: {
    '1': { id: 1, name: '张三', age: 25 },
    '2': { id: 2, name: '李四', age: 30 },
    '3': { id: 3, name: '王五', age: 35 }
  },

  getUser(id) {
    console.log(`从数据库查询用户 ${id}`);
    // 模拟数据库查询延迟
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(this.users[id] || null);
      }, 1000);
    });
  },

  updateUser(id, data) {
    console.log(`更新数据库用户 ${id}`);
    if (this.users[id]) {
      this.users[id] = { ...this.users[id], ...data };
      return Promise.resolve(this.users[id]);
    }
    return Promise.resolve(null);
  }
};

// 1. 缓存读取模式 (Cache-Aside)
async function getUserWithCache(id) {
  const cacheKey = `user:${id}`;
  
  // 先从缓存读取
  const cachedUser = await client.get(cacheKey);
  if (cachedUser) {
    console.log(`从缓存读取用户 ${id}`);
    return JSON.parse(cachedUser);
  }
  
  // 缓存未命中，从数据库读取
  const user = await database.getUser(id);
  
  if (user) {
    // 将数据写入缓存，设置过期时间
    await client.set(cacheKey, JSON.stringify(user), { EX: 3600 });
    console.log(`将用户 ${id} 写入缓存`);
  }
  
  return user;
}

// 2. 缓存更新模式
async function updateUserWithCache(id, data) {
  // 更新数据库
  const updatedUser = await database.updateUser(id, data);
  
  if (updatedUser) {
    const cacheKey = `user:${id}`;
    
    // 方案1: 删除缓存（推荐）
    await client.del(cacheKey);
    console.log(`删除用户 ${id} 的缓存`);
    
    // 方案2: 更新缓存
    // await client.set(cacheKey, JSON.stringify(updatedUser), { EX: 3600 });
  }
  
  return updatedUser;
}

// 3. 缓存穿透解决方案
async function getUserPreventPenetration(id) {
  const cacheKey = `user:${id}`;
  
  // 先从缓存读取
  const cachedUser = await client.get(cacheKey);
  
  // 缓存命中
  if (cachedUser) {
    if (cachedUser === 'NULL') {
      return null; // 返回空对象
    }
    return JSON.parse(cachedUser);
  }
  
  // 缓存未命中，从数据库读取
  const user = await database.getUser(id);
  
  if (user) {
    await client.set(cacheKey, JSON.stringify(user), { EX: 3600 });
  } else {
    // 缓存空对象，防止穿透
    await client.set(cacheKey, 'NULL', { EX: 60 });
    console.log(`缓存空对象 user:${id}`);
  }
  
  return user;
}

// 4. 缓存击穿解决方案（使用分布式锁）
async function getUserPreventBreakdown(id) {
  const cacheKey = `user:${id}`;
  const lockKey = `lock:user:${id}`;
  
  // 先从缓存读取
  const cachedUser = await client.get(cacheKey);
  if (cachedUser) {
    return JSON.parse(cachedUser);
  }
  
  // 获取分布式锁
  const lock = await client.set(lockKey, '1', { NX: true, EX: 5 });
  
  if (lock) {
    try {
      // 获取锁成功，从数据库读取
      const user = await database.getUser(id);
      
      if (user) {
        await client.set(cacheKey, JSON.stringify(user), { EX: 3600 });
      }
      
      return user;
    } finally {
      // 释放锁
      await client.del(lockKey);
    }
  } else {
    // 获取锁失败，等待后重试
    console.log('获取锁失败，等待重试');
    await new Promise(resolve => setTimeout(resolve, 100));
    return getUserPreventBreakdown(id);
  }
}

// 5. 缓存雪崩解决方案（设置随机过期时间）
async function setCacheWithRandomTTL(key, value) {
  // 设置随机过期时间，避免缓存同时失效
  const ttl = 3600 + Math.floor(Math.random() * 3600);
  await client.set(key, JSON.stringify(value), { EX: ttl });
  console.log(`设置缓存 ${key}，TTL: ${ttl} 秒`);
}

// 6. 热点数据永不过期 + 后台更新
async function getHotData(id) {
  const cacheKey = `hot:user:${id}`;
  
  // 热点数据永不过期
  let cachedUser = await client.get(cacheKey);
  
  if (!cachedUser) {
    // 首次加载
    const user = await database.getUser(id);
    if (user) {
      await client.set(cacheKey, JSON.stringify(user)); // 不设置过期时间
    }
    return user;
  }
  
  // 后台异步更新
  const needUpdate = await client.get(`${cacheKey}:need_update`);
  if (!needUpdate) {
    await client.set(`${cacheKey}:need_update`, '1', { EX: 60 }); // 每分钟更新一次
    
    // 后台异步更新数据
    setTimeout(async () => {
      const user = await database.getUser(id);
      if (user) {
        await client.set(cacheKey, JSON.stringify(user));
        console.log(`后台更新热点数据 ${cacheKey}`);
      }
    }, 0);
  }
  
  return JSON.parse(cachedUser);
}

// 测试示例
async function testCachePatterns() {
  await client.connect();
  console.log('Redis 连接成功');

  try {
    // 测试缓存读取模式
    console.log('\n--- 测试缓存读取模式 ---');
    await getUserWithCache(1); // 从数据库读取
    await getUserWithCache(1); // 从缓存读取

    // 测试缓存更新模式
    console.log('\n--- 测试缓存更新模式 ---');
    await updateUserWithCache(1, { age: 26 });
    await getUserWithCache(1); // 从数据库读取新数据

    // 测试缓存穿透解决方案
    console.log('\n--- 测试缓存穿透解决方案 ---');
    await getUserPreventPenetration(999); // 不存在的用户
    await getUserPreventPenetration(999); // 从缓存读取空对象

    // 测试缓存击穿解决方案
    console.log('\n--- 测试缓存击穿解决方案 ---');
    await getUserPreventBreakdown(2);
    await getUserPreventBreakdown(2);

    // 测试热点数据
    console.log('\n--- 测试热点数据 ---');
    await getHotData(3);
    await getHotData(3);

    console.log('\n所有缓存模式测试完成!');
  } catch (err) {
    console.error('测试失败:', err);
  } finally {
    await client.quit();
    console.log('Redis 连接已关闭');
  }
}

testCachePatterns();

// 运行方式: node cache-patterns.js
// 确保 Redis 服务器正在运行