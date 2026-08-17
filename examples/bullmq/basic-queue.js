// BullMQ 基础队列示例

const { Queue, Worker, QueueEvents, Job } = require('bullmq');

// 创建队列
const queue = new Queue('example-queue', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

// 创建队列事件监听器
const queueEvents = new QueueEvents('example-queue', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

// 监听队列事件
queueEvents.on('added', (job) => {
  console.log(`任务已添加: ${job.jobId}`);
});

queueEvents.on('completed', (job) => {
  console.log(`任务完成: ${job.jobId}`);
});

queueEvents.on('failed', (job) => {
  console.log(`任务失败: ${job.jobId}, 错误: ${job.failedReason}`);
});

// 创建 Worker
const worker = new Worker(
  'example-queue',
  async (job) => {
    console.log(`处理任务: ${job.id}, 数据:`, job.data);

    // 模拟任务处理时间
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 返回结果
    return {
      result: `任务 ${job.id} 处理完成`,
      processedAt: new Date().toISOString(),
    };
  },
  {
    connection: {
      host: 'localhost',
      port: 6379,
    },
    concurrency: 3, // 并发处理 3 个任务
  },
);

// Worker 事件
worker.on('completed', (job, result) => {
  console.log(`Worker 完成任务: ${job.id}, 结果:`, result);
});

worker.on('failed', (job, err) => {
  console.log(`Worker 任务失败: ${job.id}, 错误:`, err.message);
});

// 添加任务
async function addJobs() {
  // 1. 添加普通任务
  const job1 = await queue.add('task', { name: '任务1', priority: 1 });
  console.log(`添加任务1: ${job1.id}`);

  // 2. 添加带优先级的任务
  const job2 = await queue.add(
    'task',
    { name: '任务2', priority: 2 },
    { priority: 2 },
  );
  console.log(`添加任务2 (高优先级): ${job2.id}`);

  // 3. 添加延迟任务
  const job3 = await queue.add(
    'task',
    { name: '任务3 (延迟)' },
    { delay: 3000 },
  );
  console.log(`添加延迟任务3: ${job3.id}`);

  // 4. 添加重复任务
  const job4 = await queue.add(
    'task',
    { name: '任务4 (重复)' },
    {
      repeat: {
        every: 2000, // 每 2 秒执行一次
        limit: 3, // 最多执行 3 次
      },
    },
  );
  console.log(`添加重复任务4: ${job4.id}`);

  // 5. 添加带超时的任务
  const job5 = await queue.add(
    'task',
    { name: '任务5 (超时)' },
    {
      timeout: 500, // 500ms 超时
    },
  );
  console.log(`添加超时任务5: ${job5.id}`);
}

// 获取任务状态
async function getJobStatus(jobId) {
  const job = await queue.getJob(jobId);
  if (job) {
    const state = await job.getState();
    console.log(`任务 ${jobId} 状态: ${state}`);
    return state;
  }
  return null;
}

// 暂停和恢复队列
async function pauseAndResumeQueue() {
  console.log('\n暂停队列...');
  await queue.pause();

  // 添加任务，任务将不会被处理
  await queue.add('task', { name: '暂停期间的任务' });
  console.log('添加了暂停期间的任务');

  setTimeout(async () => {
    console.log('\n恢复队列...');
    await queue.resume();
  }, 3000);
}

// 测试
async function testQueue() {
  console.log('BullMQ 队列测试开始\n');

  // 添加任务
  await addJobs();

  // 获取任务状态
  setTimeout(async () => {
    await getJobStatus('1');
  }, 2000);

  // 暂停和恢复队列
  setTimeout(async () => {
    await pauseAndResumeQueue();
  }, 5000);

  // 停止 Worker
  setTimeout(async () => {
    console.log('\n停止 Worker...');
    await worker.close();
    console.log('Worker 已停止');
  }, 10000);
}

testQueue();

// 运行方式: node basic-queue.js
// 确保 Redis 服务器正在运行

// 任务状态:
// - waiting: 等待中
// - active: 处理中
// - completed: 已完成
// - failed: 失败
// - delayed: 延迟中
// - paused: 暂停中
