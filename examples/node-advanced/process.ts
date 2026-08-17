// Node.js 进程管理示例（TypeScript）
// 运行：npx tsx examples/node-advanced/process.ts
// 测试：curl http://localhost:3000/ （多次请求会分配到不同工作进程）

import cluster, { type Worker } from 'node:cluster';
import http from 'node:http';
import os from 'node:os';

const numCPUs = os.cpus().length;
const PORT = Number(process.env.PORT ?? 3000);

// 主进程：派生 worker 并监控其生命周期
if (cluster.isPrimary) {
  console.log(`主进程 ${process.pid} 正在运行（CPU 核数：${numCPUs}）`);

  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on(
    'exit',
    (worker: Worker, code: number | null, signal: string | null) => {
      console.log(
        `工作进程 ${worker.process.pid} 退出，代码: ${code}, 信号: ${signal}`,
      );
      // 崩溃后自动重启，保持服务可用
      cluster.fork();
    },
  );

  // 监听 worker 消息
  for (const worker of Object.values(cluster.workers ?? {})) {
    worker?.on('message', (msg) => {
      console.log(`收到工作进程 ${worker.process.pid} 的消息:`, msg);
    });
  }

  // 主进程也捕获未处理的异常，避免静默崩溃
  process.on('uncaughtException', (err) => {
    console.error('[主进程] uncaughtException:', err);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('[主进程] unhandledRejection:', reason);
  });

  // 主进程定时向 worker 广播问候（演示 IPC）
  setTimeout(() => {
    for (const worker of Object.values(cluster.workers ?? {})) {
      worker?.send('来自主进程的问候');
    }
  }, 2000);
} else {
  // 工作进程：创建 HTTP 服务器
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Hello from 工作进程 ${process.pid}\n`);
    process.send?.({ workerId: process.pid, requestUrl: req.url });
  });

  server.listen(PORT);
  console.log(`工作进程 ${process.pid} 已启动，监听端口 ${PORT}`);

  process.on('message', (msg) => {
    console.log(`工作进程 ${process.pid} 收到主进程消息:`, msg);
  });

  // 优雅关闭：停止接收新连接 + 等待在途请求完成 + 超时兜底
  const shutdown = (signal: string): void => {
    console.log(`工作进程 ${process.pid} 收到 ${signal}，正在关闭...`);
    server.close(() => {
      console.log(`工作进程 ${process.pid} 已关闭`);
      process.exit(0);
    });
    // 兜底：强制退出，避免连接挂起
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

// 进程元信息（所有进程都打印，便于观察）
console.log('NODE_ENV:', process.env.NODE_ENV ?? '(未设置)');
console.log('进程 PID:', process.pid);
console.log('平台:', process.platform);
console.log('内存使用:', process.memoryUsage());
