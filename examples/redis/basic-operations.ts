// Redis 基础操作示例（TypeScript）
// 运行：npx tsx examples/redis/basic-operations.ts
// 前置：本地 Redis 运行中，或通过环境变量 REDIS_URL/REDIS_HOST/REDIS_PORT 指定

import { createRedisClient } from './redis-client';

async function runOperations(): Promise<void> {
  const client = createRedisClient();
  // 独立的订阅连接：Redis 在订阅模式下不能执行普通命令，需单独客户端
  const subscriber = client.duplicate();

  try {
    await Promise.all([client.connect(), subscriber.connect()]);
    console.log('Redis 连接成功');

    // 1. String
    await client.set('name', '张三');
    console.log('String - name:', await client.get('name'));

    await client.set('age', '25', { EX: 60 }); // 60 秒过期
    console.log('String - age:', await client.get('age'));

    await client.incr('counter');
    await client.incr('counter');
    console.log('String - counter:', await client.get('counter'));

    // 2. Hash
    await client.hSet('user:1', {
      name: '张三',
      age: '25',
      email: 'zhangsan@example.com',
    });
    console.log('Hash - user:', await client.hGetAll('user:1'));
    console.log('Hash - userName:', await client.hGet('user:1', 'name'));

    // 3. List
    await client.lPush('fruits', ['apple', 'banana', 'orange']);
    console.log('List - fruits:', await client.lRange('fruits', 0, -1));
    console.log('List - popped:', await client.rPop('fruits'));

    // 4. Set
    await client.sAdd('tags', ['javascript', 'typescript', 'nodejs']);
    console.log('Set - tags:', await client.sMembers('tags'));
    console.log(
      'Set - isMember:',
      await client.sIsMember('tags', 'typescript'),
    );

    // 5. ZSet
    await client.zAdd('scores', [
      { score: 95, value: '张三' },
      { score: 88, value: '李四' },
      { score: 92, value: '王五' },
    ]);
    console.log(
      'ZSet - sortedScores:',
      await client.zRangeWithScores('scores', 0, -1),
    );
    console.log('ZSet - rank:', await client.zRank('scores', '张三'));

    // 6. 事务（MULTI/EXEC）：命令排队后原子执行
    const result = await client
      .multi()
      .set('key1', 'value1')
      .set('key2', 'value2')
      .exec();
    console.log('Transaction - result:', result);

    // 7. 发布/订阅：subscriber 订阅，client 发布
    await subscriber.subscribe('news', (message) => {
      console.log('订阅消息:', message);
    });
    await client.publish('news', 'Hello, Redis Pub/Sub!');
    // 给订阅回调一点时间投递
    await new Promise((r) => setTimeout(r, 200));

    // 8. 过期时间
    await client.expire('name', 30);
    console.log('TTL - name:', await client.ttl('name'));

    // 9. 删除键
    await client.del('counter');
    console.log('Deleted - counter:', await client.get('counter'));

    // 10. 批量操作
    await client.mSet([
      ['key3', 'value3'],
      ['key4', 'value4'],
      ['key5', 'value5'],
    ]);
    console.log('MGet - values:', await client.mGet(['key3', 'key4', 'key5']));

    console.log('所有操作完成!');
  } catch (err) {
    console.error('操作失败:', err);
    process.exitCode = 1;
  } finally {
    // 确保两个连接都被关闭；quit 优雅关闭，失败则强制 disconnect
    await Promise.allSettled([subscriber.quit(), client.quit()]);
    console.log('Redis 连接已关闭');
  }
}

runOperations();
