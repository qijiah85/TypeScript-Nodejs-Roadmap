// Node.js 进程管理示例

const cluster = require('cluster');
const http = require('http');
const os = require('os');

// 获取 CPU 核心数
const numCPUs = os.cpus().length;

if (cluster.isPrimary) {
  console.log(`主进程 ${process.pid} 正在运行`);

  // 为每个 CPU 核心创建一个工作进程
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  // 监听工作进程退出事件
  cluster.on('exit', (worker, code, signal) => {
    console.log(
      `工作进程 ${worker.process.pid} 退出，代码: ${code}, 信号: ${signal}`,
    );
    // 重新启动工作进程
    cluster.fork();
  });

  // 监听工作进程消息
  for (const worker of Object.values(cluster.workers)) {
    worker.on('message', (msg) => {
      console.log(`收到工作进程 ${worker.process.pid} 的消息:`, msg);
    });
  }
} else {
  // 工作进程创建 HTTP 服务器
  const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end(`Hello from 工作进程 ${process.pid}\n`);

    // 向主进程发送消息
    process.send({ workerId: process.pid, requestUrl: req.url });
  });

  server.listen(3000);
  console.log(`工作进程 ${process.pid} 已启动，监听端口 3000`);

  // 监听主进程消息
  process.on('message', (msg) => {
    console.log(`工作进程 ${process.pid} 收到主进程消息:`, msg);
  });

  // 优雅关闭
  process.on('SIGTERM', () => {
    console.log(`工作进程 ${process.pid} 收到 SIGTERM 信号，正在关闭...`);
    server.close(() => {
      console.log(`工作进程 ${process.pid} 已关闭`);
      process.exit(0);
    });
  });
}

// 运行方式: node process.js
// 测试: curl http://localhost:3000/ (多次请求会分配到不同工作进程)

// 进程间通信示例
if (cluster.isPrimary) {
  // 向工作进程发送消息
  setTimeout(() => {
    for (const worker of Object.values(cluster.workers)) {
      worker.send('来自主进程的问候');
    }
  }, 2000);
}

// 环境变量
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('进程 ID:', process.pid);
console.log('平台:', process.platform);
console.log('内存使用:', process.memoryUsage());
