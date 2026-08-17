// 并发控制示例

// 1. Promise.all - 并行执行所有 Promise
console.log('--- Promise.all ---');
const promises1 = [
  Promise.resolve('A'),
  Promise.resolve('B'),
  Promise.resolve('C'),
];

Promise.all(promises1)
  .then((results) => console.log('Promise.all 结果:', results))
  .catch((err) => console.error('Promise.all 错误:', err));

// 2. Promise.allSettled - 等待所有 Promise 完成（不管成功失败）
console.log('\n--- Promise.allSettled ---');
const promises2 = [
  Promise.resolve('成功1'),
  Promise.reject(new Error('失败1')),
  Promise.resolve('成功2'),
];

Promise.allSettled(promises2).then((results) => {
  console.log('Promise.allSettled 结果:', results);
  const successes = results.filter((r) => r.status === 'fulfilled');
  const failures = results.filter((r) => r.status === 'rejected');
  console.log('成功:', successes.length, '失败:', failures.length);
});

// 3. Promise.race - 返回第一个完成的 Promise
console.log('\n--- Promise.race ---');
const promises3 = [
  new Promise((resolve) => setTimeout(() => resolve('第一个'), 300)),
  new Promise((resolve) => setTimeout(() => resolve('第二个'), 200)),
  new Promise((resolve) => setTimeout(() => resolve('第三个'), 100)),
];

Promise.race(promises3).then((result) =>
  console.log('Promise.race 结果:', result),
);

// 4. Promise.any - 返回第一个成功的 Promise
console.log('\n--- Promise.any ---');
const promises4 = [
  Promise.reject(new Error('失败1')),
  Promise.reject(new Error('失败2')),
  Promise.resolve('成功'),
];

Promise.any(promises4)
  .then((result) => console.log('Promise.any 结果:', result))
  .catch((err) => console.error('Promise.any 所有失败:', err));

// 5. 串行执行
console.log('\n--- 串行执行 ---');
async function serialExecute(tasks) {
  const results = [];
  for (const task of tasks) {
    const result = await task();
    results.push(result);
  }
  return results;
}

const serialTasks = [
  () => new Promise((r) => setTimeout(() => r('串行1'), 200)),
  () => new Promise((r) => setTimeout(() => r('串行2'), 100)),
  () => new Promise((r) => setTimeout(() => r('串行3'), 150)),
];

serialExecute(serialTasks).then((results) =>
  console.log('串行执行结果:', results),
);

// 6. 并发执行（无限制）
console.log('\n--- 并发执行（无限制） ---');
async function parallelExecute(tasks) {
  const promises = tasks.map((task) => task());
  return Promise.all(promises);
}

parallelExecute(serialTasks).then((results) =>
  console.log('并发执行结果:', results),
);

// 7. 带限制的并发执行
console.log('\n--- 带限制的并发执行 ---');
async function limitedParallelExecute(tasks, limit) {
  const results = [];
  const executing = [];

  for (const task of tasks) {
    const promise = task().then((result) => {
      executing.splice(executing.indexOf(promise), 1);
      return result;
    });

    executing.push(promise);
    results.push(promise);

    if (executing.length >= limit) {
      await Promise.race(executing);
    }
  }

  return Promise.all(results);
}

const manyTasks = Array.from(
  { length: 10 },
  (_, i) => () =>
    new Promise((r) =>
      setTimeout(() => r(`任务${i + 1}`), Math.random() * 1000),
    ),
);

limitedParallelExecute(manyTasks, 3).then((results) => {
  console.log('带限制的并发执行结果:', results);
});

// 8. 使用 p-limit 库（需要安装）
// console.log('\n--- 使用 p-limit ---');
// const pLimit = require('p-limit');
// const limit = pLimit(3);
// const limitedTasks = manyTasks.map(task => limit(task));
// Promise.all(limitedTasks).then(results => console.log('p-limit 结果:', results));

// 9. 超时控制
console.log('\n--- 超时控制 ---');
function timeoutPromise(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('超时')), ms)),
  ]);
}

const slowPromise = new Promise((r) => setTimeout(() => r('慢任务完成'), 3000));
timeoutPromise(slowPromise, 1000)
  .then((result) => console.log('超时控制结果:', result))
  .catch((err) => console.error('超时控制错误:', err.message));

// 10. 重试机制
console.log('\n--- 重试机制 ---');
async function retry(fn, maxRetries, delay = 1000) {
  let attempts = 0;

  while (attempts < maxRetries) {
    try {
      return await fn();
    } catch (err) {
      attempts++;
      console.log(`重试第 ${attempts} 次，错误: ${err.message}`);
      if (attempts < maxRetries) {
        await new Promise((r) => setTimeout(r, delay * attempts));
      }
    }
  }

  throw new Error(`重试 ${maxRetries} 次后仍失败`);
}

let retryCount = 0;
const flakyTask = () => {
  retryCount++;
  if (retryCount < 3) {
    throw new Error('故意失败');
  }
  return Promise.resolve('成功');
};

retry(flakyTask, 3)
  .then((result) => console.log('重试结果:', result))
  .catch((err) => console.error('重试最终失败:', err.message));

// 11. 异步迭代器
console.log('\n--- 异步迭代器 ---');
async function* asyncGenerator(count) {
  for (let i = 1; i <= count; i++) {
    await new Promise((r) => setTimeout(r, 200));
    yield `生成值 ${i}`;
  }
}

async function iterateAsync() {
  for await (const value of asyncGenerator(5)) {
    console.log('异步迭代:', value);
  }
}

iterateAsync();

// 12. 批处理请求
console.log('\n--- 批处理请求 ---');
async function batchRequests(items, batchSize, handler) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map((item) => handler(item)));
    results.push(...batchResults);
  }
  return results;
}

const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
batchRequests(
  items,
  3,
  (item) => new Promise((r) => setTimeout(() => r(`处理 ${item}`), 100)),
).then((results) => console.log('批处理结果:', results));
