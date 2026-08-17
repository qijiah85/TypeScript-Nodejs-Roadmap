// Redis 基础操作示例

const redis = require('redis');

// 创建 Redis 客户端
const client = redis.createClient({
  host: 'localhost',
  port: 6379,
});

// 连接 Redis
client
  .connect()
  .then(() => {
    console.log('Redis 连接成功');
    runOperations();
  })
  .catch((err) => {
    console.error('Redis 连接失败:', err);
  });

async function runOperations() {
  try {
    // 1. String 类型操作
    await client.set('name', '张三');
    const name = await client.get('name');
    console.log('String - name:', name);

    await client.set('age', 25, { EX: 60 }); // 设置过期时间 60 秒
    const age = await client.get('age');
    console.log('String - age:', age);

    await client.incr('counter');
    await client.incr('counter');
    const counter = await client.get('counter');
    console.log('String - counter:', counter);

    // 2. Hash 类型操作
    await client.hSet('user:1', {
      name: '张三',
      age: 25,
      email: 'zhangsan@example.com',
    });

    const user = await client.hGetAll('user:1');
    console.log('Hash - user:', user);

    const userName = await client.hGet('user:1', 'name');
    console.log('Hash - userName:', userName);

    // 3. List 类型操作
    await client.lPush('fruits', 'apple');
    await client.lPush('fruits', 'banana');
    await client.lPush('fruits', 'orange');

    const fruits = await client.lRange('fruits', 0, -1);
    console.log('List - fruits:', fruits);

    const popped = await client.rPop('fruits');
    console.log('List - popped:', popped);

    // 4. Set 类型操作
    await client.sAdd('tags', 'javascript');
    await client.sAdd('tags', 'typescript');
    await client.sAdd('tags', 'nodejs');

    const tags = await client.sMembers('tags');
    console.log('Set - tags:', tags);

    const isMember = await client.sIsMember('tags', 'typescript');
    console.log('Set - isMember:', isMember);

    // 5. ZSet 类型操作
    await client.zAdd('scores', { score: 95, value: '张三' });
    await client.zAdd('scores', { score: 88, value: '李四' });
    await client.zAdd('scores', { score: 92, value: '王五' });

    const sortedScores = await client.zRange('scores', 0, -1, {
      WITHSCORES: true,
    });
    console.log('ZSet - sortedScores:', sortedScores);

    const rank = await client.zRank('scores', '张三');
    console.log('ZSet - rank:', rank);

    // 6. 事务操作
    const multi = client.multi();
    multi.set('key1', 'value1');
    multi.set('key2', 'value2');
    const result = await multi.exec();
    console.log('Transaction - result:', result);

    // 7. 发布/订阅
    const subscriber = redis.createClient({
      host: 'localhost',
      port: 6379,
    });

    subscriber.connect().then(async () => {
      await subscriber.subscribe('news', (message) => {
        console.log('订阅消息:', message);
      });
    });

    setTimeout(async () => {
      await client.publish('news', 'Hello, Redis Pub/Sub!');
    }, 1000);

    // 8. 过期时间
    await client.expire('name', 30); // 设置过期时间 30 秒
    const ttl = await client.ttl('name');
    console.log('TTL - name:', ttl);

    // 9. 删除键
    await client.del('counter');
    const deleted = await client.get('counter');
    console.log('Deleted - counter:', deleted);

    // 10. 批量操作
    await client.mSet([
      ['key3', 'value3'],
      ['key4', 'value4'],
      ['key5', 'value5'],
    ]);
    const values = await client.mGet(['key3', 'key4', 'key5']);
    console.log('MGet - values:', values);

    console.log('所有操作完成!');
  } catch (err) {
    console.error('操作失败:', err);
  } finally {
    // 关闭连接
    setTimeout(() => {
      client.quit();
      console.log('Redis 连接已关闭');
    }, 2000);
  }
}

// 运行方式: node basic-operations.js
// 确保 Redis 服务器正在运行
