// Node.js Worker Threads 示例

const {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} = require('worker_threads');

// 主线程
if (isMainThread) {
  console.log('主线程:', process.pid);

  // 创建工作线程
  const worker1 = new Worker(__filename, {
    workerData: { id: 1, task: '计算斐波那契数列' },
  });

  const worker2 = new Worker(__filename, {
    workerData: { id: 2, task: '计算阶乘' },
  });

  // 监听工作线程消息
  worker1.on('message', (result) => {
    console.log('Worker 1 结果:', result);
  });

  worker2.on('message', (result) => {
    console.log('Worker 2 结果:', result);
  });

  // 监听工作线程错误
  worker1.on('error', (err) => {
    console.error('Worker 1 错误:', err);
  });

  worker2.on('error', (err) => {
    console.error('Worker 2 错误:', err);
  });

  // 监听工作线程退出
  worker1.on('exit', (code) => {
    console.log('Worker 1 退出，代码:', code);
  });

  worker2.on('exit', (code) => {
    console.log('Worker 2 退出，代码:', code);
  });

  // 向工作线程发送消息
  setTimeout(() => {
    worker1.postMessage({ fibonacci: 40 });
    worker2.postMessage({ factorial: 20 });
  }, 100);
} else {
  // 工作线程
  console.log(`工作线程 ${workerData.id} 启动:`, process.pid);

  // 监听主线程消息
  parentPort.on('message', (msg) => {
    console.log(`工作线程 ${workerData.id} 收到消息:`, msg);

    if (msg.fibonacci) {
      const result = fibonacci(msg.fibonacci);
      parentPort.postMessage({
        task: workerData.task,
        input: msg.fibonacci,
        result,
      });
    }

    if (msg.factorial) {
      const result = factorial(msg.factorial);
      parentPort.postMessage({
        task: workerData.task,
        input: msg.factorial,
        result,
      });
    }
  });

  // 计算斐波那契数列
  function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
  }

  // 计算阶乘
  function factorial(n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  }
}

// 运行方式: node worker-threads.js
// 注意: Worker Threads 需要 Node.js 12+

// 线程池示例
const { ThreadPool } = require('worker-threads-pool');

function runThreadPool() {
  const pool = new ThreadPool({ max: 4 });

  for (let i = 0; i < 10; i++) {
    pool
      .exec(__filename, { workerData: { id: i } })
      .then((result) => {
        console.log('线程池结果:', result);
      })
      .catch((err) => {
        console.error('线程池错误:', err);
      });
  }

  pool.destroy();
}

// runThreadPool(); // 需要安装 worker-threads-pool 包
