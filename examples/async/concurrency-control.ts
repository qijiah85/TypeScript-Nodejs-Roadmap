// 并发控制示例（TypeScript）
// 运行：npx tsx examples/async/concurrency-control.ts

/** 异步任务：返回 Promise 的无参函数 */
type AsyncTask<T> = () => Promise<T>;

// 1. Promise.all - 并行执行所有 Promise，任一失败则整体 reject
console.log('--- Promise.all ---');
const promises1: Promise<string>[] = [
  Promise.resolve('A'),
  Promise.resolve('B'),
  Promise.resolve('C'),
];

Promise.all(promises1)
  .then((results) => console.log('Promise.all 结果:', results))
  .catch((err) => console.error('Promise.all 错误:', err));

// 2. Promise.allSettled - 等待所有 Promise 完成（无论成功失败）
console.log('\n--- Promise.allSettled ---');
const promises2: Promise<string>[] = [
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

// 3. Promise.race - 返回第一个完成（成功或失败）的 Promise
console.log('\n--- Promise.race ---');
const delay = <T>(value: T, ms: number): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

Promise.race([delay('第一个', 300), delay('第二个', 200), delay('第三个', 100)])
  .then((result) => console.log('Promise.race 结果:', result))
  .catch((err) => console.error('Promise.race 错误:', err));

// 4. Promise.any - 返回第一个成功的 Promise
console.log('\n--- Promise.any ---');
Promise.any([
  Promise.reject(new Error('失败1')),
  Promise.reject(new Error('失败2')),
  Promise.resolve('成功'),
])
  .then((result) => console.log('Promise.any 结果:', result))
  .catch((err) => console.error('Promise.any 所有失败:', err));

// 5. 串行执行：逐个 await，保证顺序，任一失败立即抛出
console.log('\n--- 串行执行 ---');
async function serialExecute<T>(tasks: AsyncTask<T>[]): Promise<T[]> {
  const results: T[] = [];
  for (const task of tasks) {
    results.push(await task());
  }
  return results;
}

const serialTasks: AsyncTask<string>[] = [
  () => delay('串行1', 200),
  () => delay('串行2', 100),
  () => delay('串行3', 150),
];

serialExecute(serialTasks)
  .then((results) => console.log('串行执行结果:', results))
  .catch((err) => console.error('串行执行错误:', err));

// 6. 并发执行（无限制）
console.log('\n--- 并发执行（无限制） ---');
async function parallelExecute<T>(tasks: AsyncTask<T>[]): Promise<T[]> {
  return Promise.all(tasks.map((task) => task()));
}

parallelExecute(serialTasks)
  .then((results) => console.log('并发执行结果:', results))
  .catch((err) => console.error('并发执行错误:', err));

// 7. 带并发上限的执行
// 关键点：保持 executing 集合追踪“在途”Promise，达到上限时用 Promise.race 等待任一完成。
// 修复原实现的错误传播问题：单个任务失败会通过 Promise.all(results) 正确抛出。
console.log('\n--- 带限制的并发执行 ---');
async function limitedParallelExecute<T>(
  tasks: AsyncTask<T>[],
  limit: number,
): Promise<T[]> {
  if (limit <= 0) throw new RangeError('limit 必须为正整数');

  const results: Promise<T>[] = [];
  const executing = new Set<Promise<unknown>>();

  for (const task of tasks) {
    const p = task();
    results.push(p);

    // 无论成功失败都要从 executing 中移除，避免泄漏
    const tracked: Promise<unknown> = p.then(
      () => executing.delete(tracked),
      () => executing.delete(tracked),
    );
    executing.add(tracked);

    if (executing.size >= limit) {
      await Promise.race(executing);
    }
  }

  return Promise.all(results);
}

const manyTasks: AsyncTask<string>[] = Array.from(
  { length: 10 },
  (_, i) => () => delay(`任务${i + 1}`, Math.random() * 1000),
);

limitedParallelExecute(manyTasks, 3)
  .then((results) => console.log('带限制的并发执行结果:', results))
  .catch((err) => console.error('带限制的并发执行错误:', err));

// 8. 超时控制：用 Promise.race 与定时器竞争，并在结束后清理定时器
console.log('\n--- 超时控制 ---');
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`操作超时（${ms}ms）`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

withTimeout(delay('慢任务完成', 3000), 1000)
  .then((result) => console.log('超时控制结果:', result))
  .catch((err: unknown) =>
    console.error('超时控制错误:', (err as Error).message),
  );

// 9. 重试机制：指数退避 + 抖动（jitter），支持 AbortSignal 取消
console.log('\n--- 重试机制 ---');
interface RetryOptions {
  retries?: number;
  baseDelay?: number;
  maxDelay?: number;
  signal?: AbortSignal;
}

async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  { retries = 3, baseDelay = 200, maxDelay = 5000, signal }: RetryOptions = {},
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    if (signal?.aborted) throw new Error('重试已取消');
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      if (attempt === retries) break;
      // 指数退避：baseDelay * 2^(attempt-1)，叠加随机抖动，避免惊群
      const backoff = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
      const jitter = Math.random() * backoff * 0.2;
      console.log(
        `重试第 ${attempt} 次失败：${(err as Error).message}，${Math.round(
          backoff + jitter,
        )}ms 后重试`,
      );
      await delay(null, backoff + jitter);
    }
  }
  throw new Error(
    `重试 ${retries} 次后仍失败：${(lastError as Error)?.message ?? '未知错误'}`,
  );
}

let flakyCount = 0;
retry(async () => {
  flakyCount++;
  if (flakyCount < 3) throw new Error('临时故障');
  return '成功';
})
  .then((result) => console.log('重试结果:', result))
  .catch((err) => console.error('重试最终失败:', err.message));

// 10. 异步迭代器：按需产出，天然背压
console.log('\n--- 异步迭代器 ---');
async function* asyncGenerator(count: number): AsyncGenerator<string> {
  for (let i = 1; i <= count; i++) {
    await delay(null, 200);
    yield `生成值 ${i}`;
  }
}

(async () => {
  for await (const value of asyncGenerator(3)) {
    console.log('异步迭代:', value);
  }
})();

// 11. 批处理：将大集合分批并发处理，控制单批压力
console.log('\n--- 批处理请求 ---');
async function batchProcess<T, R>(
  items: T[],
  batchSize: number,
  handler: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    results.push(...(await Promise.all(batch.map(handler))));
  }
  return results;
}

batchProcess([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, (item) =>
  delay(`处理 ${item}`, 100),
)
  .then((results) => console.log('批处理结果:', results))
  .catch((err) => console.error('批处理错误:', err));

// 12. 防抖（debounce）：连续触发只在“停止触发 wait 毫秒后”执行最后一次
// 典型场景：搜索框输入联想、窗口 resize。
console.log('\n--- 防抖 / 节流 ---');
function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number,
): ((...args: A) => void) & { cancel: () => void } {
  let timer: NodeJS.Timeout | null = null;
  const debounced = (...args: A): void => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, wait);
  };
  debounced.cancel = (): void => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  return debounced;
}

// 13. 节流（throttle）：单位时间内最多执行一次
// 典型场景：滚动加载、按钮防连点、高频上报。
function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  interval: number,
): (...args: A) => void {
  let last = 0;
  let timer: NodeJS.Timeout | null = null;
  return (...args: A): void => {
    const now = Date.now();
    const remaining = interval - (now - last);
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      last = now;
      fn(...args);
    } else if (!timer) {
      // 保证最后一次触发也会执行（trailing 调用）
      timer = setTimeout(() => {
        last = Date.now();
        timer = null;
        fn(...args);
      }, remaining);
    }
  };
}

const logSearch = debounce((q: string) => console.log('防抖搜索:', q), 300);
logSearch('a');
logSearch('ab');
logSearch('abc'); // 仅最后一次在 300ms 后执行

const report = throttle((n: number) => console.log('节流上报:', n), 300);
report(1); // 立即执行
report(2);
report(3); // 300ms 内被合并，trailing 执行最后一次
