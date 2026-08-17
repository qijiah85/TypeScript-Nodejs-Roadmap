// Node.js Worker Threads 示例（TypeScript）
// 运行：npx tsx examples/node-advanced/worker-threads.ts
// 注意：Worker Threads 需要 Node.js 12+

import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

interface WorkerInit {
  id: number;
  task: string;
}

interface WorkerRequest {
  fibonacci?: number;
  factorial?: number;
}

interface WorkerResult {
  task: string;
  input: number;
  result: number;
}

// 主线程：派发任务并收集结果
if (isMainThread) {
  console.log('主线程:', process.pid);

  const worker1 = new Worker(__filename, {
    workerData: { id: 1, task: '计算斐波那契数列' },
  });
  const worker2 = new Worker(__filename, {
    workerData: { id: 2, task: '计算阶乘' },
  });

  // 统一的事件处理：错误与结果都通过 message/error 事件传递
  for (const worker of [worker1, worker2]) {
    worker.on('message', (result: WorkerResult) => {
      console.log(
        `Worker ${(worker as unknown as { workerData: WorkerInit }).workerData.id} 结果:`,
        result,
      );
    });
    worker.on('error', (err: Error) => {
      console.error(
        `Worker ${(worker as unknown as { workerData: WorkerInit }).workerData.id} 错误:`,
        err,
      );
    });
    worker.on('exit', (code: number) => {
      console.log(
        `Worker ${(worker as unknown as { workerData: WorkerInit }).workerData.id} 退出，代码:`,
        code,
      );
    });
  }

  // 派发任务
  setTimeout(() => {
    worker1.postMessage({ fibonacci: 30 } satisfies WorkerRequest);
    worker2.postMessage({ factorial: 20 } satisfies WorkerRequest);
  }, 100);
} else {
  // 工作线程
  if (!parentPort) throw new Error('parentPort 不存在');
  console.log(`工作线程 ${workerData.id} 启动:`, process.pid);

  const fibonacci = (n: number): number => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
  };

  const factorial = (n: number): number => {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  };

  parentPort.on('message', (msg: WorkerRequest) => {
    console.log(`工作线程 ${workerData.id} 收到消息:`, msg);

    if (msg.fibonacci !== undefined) {
      const result = fibonacci(msg.fibonacci);
      parentPort!.postMessage({
        task: workerData.task,
        input: msg.fibonacci,
        result,
      } satisfies WorkerResult);
    }
    if (msg.factorial !== undefined) {
      const result = factorial(msg.factorial);
      parentPort!.postMessage({
        task: workerData.task,
        input: msg.factorial,
        result,
      } satisfies WorkerResult);
    }
  });
}

// 自定义线程池：基于 Worker 实现，避免引入第三方依赖
class ThreadPool {
  private readonly workers: Worker[] = [];
  private readonly queue: Array<{
    msg: WorkerRequest;
    resolve: (v: WorkerResult) => void;
    reject: (e: Error) => void;
  }> = [];
  private readonly idle: Worker[] = [];

  constructor(workerFile: string, max: number, workerData: WorkerInit) {
    for (let i = 0; i < max; i++) {
      const w = new Worker(workerFile, { workerData });
      w.on('message', (result: WorkerResult) => {
        this.idle.push(w);
        const task = this.queue.shift();
        task?.resolve(result);
        this.drainQueue(w);
      });
      w.on('error', (err: Error) => {
        this.idle.push(w);
        const task = this.queue.shift();
        task?.reject(err);
        this.drainQueue(w);
      });
      this.workers.push(w);
      this.idle.push(w);
    }
  }

  exec(msg: WorkerRequest): Promise<WorkerResult> {
    const worker = this.idle.pop();
    if (worker) {
      return new Promise((resolve, reject) => {
        this.queue.push({ msg, resolve, reject });
        this.drainQueue(worker);
      });
    }
    return new Promise((resolve, reject) => {
      this.queue.push({ msg, resolve, reject });
    });
  }

  private drainQueue(worker: Worker): void {
    const next = this.queue.shift();
    if (next) {
      worker.postMessage(next.msg);
    } else {
      this.idle.push(worker);
    }
  }

  async destroy(): Promise<void> {
    await Promise.all(this.workers.map((w) => w.terminate()));
  }
}

// 演示：线程池并发执行 10 个任务
async function runThreadPool(): Promise<void> {
  const pool = new ThreadPool(__filename, 4, { id: 0, task: '斐波那契' });
  const tasks = Array.from({ length: 10 }, (_, i) =>
    pool.exec({ fibonacci: 20 + i }),
  );
  try {
    const results = await Promise.all(tasks);
    console.log(
      '线程池结果:',
      results.map((r) => r.result),
    );
  } catch (err) {
    console.error('线程池错误:', err);
  } finally {
    await pool.destroy();
  }
}

runThreadPool().catch(console.error);
