# 第 4 章：Node.js 高级

## 🎯 学习目标

- 深入理解事件循环机制
- 掌握进程与线程管理
- 理解内存管理与优化
- 掌握流与管道
- 掌握 Node.js 性能优化

---

## 1. 事件循环深入

### 1.1 事件循环阶段

```typescript
// 事件循环的六个阶段
// 1. timers
// 2. pending callbacks
// 3. idle, prepare
// 4. poll
// 5. check
// 6. close callbacks

// 示例：理解阶段执行顺序
setTimeout(() => {
  console.log('timers');
}, 0);

setImmediate(() => {
  console.log('check');
});

process.nextTick(() => {
  console.log('nextTick');
});

console.log('sync');

// 输出顺序：
// sync
// nextTick
// timers（可能）
// check（可能）
```

### 1.2 Microtask 和 Macrotask

```typescript
// Microtask：优先级更高
Promise.resolve().then(() => {
  console.log('Promise');
});

process.nextTick(() => {
  console.log('nextTick');
});

// Macrotask：优先级较低
setTimeout(() => {
  console.log('setTimeout');
}, 0);

setImmediate(() => {
  console.log('setImmediate');
});

// 输出顺序：
// nextTick
// Promise
// setTimeout / setImmediate（取决于执行时机）
```

### 1.3 事件循环中的 I/O

```typescript
import * as fs from 'fs';

// I/O 操作在 poll 阶段完成后进入 pending callbacks 阶段
fs.readFile('./package.json', (err, data) => {
  console.log('I/O completed');
  
  setTimeout(() => {
    console.log('setTimeout');
  }, 0);
  
  setImmediate(() => {
    console.log('setImmediate');
  });
});

// 当 I/O 完成后：
// 1. 进入 pending callbacks 阶段执行回调
// 2. 由于 setImmediate 在 check 阶段执行，会在 setTimeout 之前执行
// 输出：setImmediate -> setTimeout
```

---

## 2. 进程管理

### 2.1 多进程架构

```typescript
import { fork } from 'child_process';
import * as os from 'os';

// 获取 CPU 核心数
const numCPUs = os.cpus().length;
console.log(`CPU cores: ${numCPUs}`);

// 创建工作进程
const workers: any[] = [];

for (let i = 0; i < numCPUs; i++) {
  const worker = fork('./worker.ts');
  
  worker.on('message', (msg) => {
    console.log(`Worker ${i} sent:`, msg);
  });
  
  worker.send(`Hello from master, worker ${i}`);
  workers.push(worker);
}

// 优雅关闭
process.on('SIGINT', () => {
  console.log('Master shutting down...');
  
  workers.forEach((worker) => {
    worker.kill();
  });
  
  process.exit(0);
});
```

### 2.2 工作进程

```typescript
// worker.ts
process.on('message', (msg) => {
  console.log(`Worker received: ${msg}`);
  
  // 执行耗时任务
  const result = heavyComputation();
  
  // 发送结果回主进程
  if (process.send) {
    process.send({ result });
  }
});

function heavyComputation() {
  let result = 0;
  for (let i = 0; i < 100000000; i++) {
    result += i;
  }
  return result;
}

// 监听退出信号
process.on('SIGINT', () => {
  console.log('Worker shutting down...');
  process.exit(0);
});
```

### 2.3 进程间通信

```typescript
// 主进程发送消息
worker.send({ type: 'task', data: 'hello' });

// 工作进程接收消息
process.on('message', (msg) => {
  if (msg.type === 'task') {
    const result = processTask(msg.data);
    process.send!({ type: 'result', data: result });
  }
});

// 主进程接收结果
worker.on('message', (msg) => {
  if (msg.type === 'result') {
    console.log('Result:', msg.data);
  }
});
```

---

## 3. Worker Threads

### 3.1 创建 Worker

```typescript
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';

if (isMainThread) {
  // 主线程：创建 Worker
  const worker = new Worker('./worker.ts', {
    workerData: { input: 100 }
  });
  
  worker.on('message', (result) => {
    console.log('Result from worker:', result);
  });
  
  worker.on('error', (err) => {
    console.error('Worker error:', err);
  });
  
  worker.on('exit', (code) => {
    console.log(`Worker exited with code ${code}`);
  });
} else {
  // Worker 线程：执行任务
  const input = workerData.input;
  const result = fibonacci(input);
  
  if (parentPort) {
    parentPort.postMessage(result);
  }
}

function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
```

### 3.2 共享内存

```typescript
import { Worker, isMainThread, parentPort, SharedArrayBuffer } from 'worker_threads';

if (isMainThread) {
  // 创建共享内存（1000 个 32 位整数）
  const sharedBuffer = new SharedArrayBuffer(1000 * 4);
  const sharedArray = new Int32Array(sharedBuffer);
  
  // 创建多个 Worker 共享同一块内存
  const worker1 = new Worker('./shared-worker.ts', {
    workerData: { buffer: sharedBuffer, start: 0, end: 500 }
  });
  
  const worker2 = new Worker('./shared-worker.ts', {
    workerData: { buffer: sharedBuffer, start: 500, end: 1000 }
  });
  
  worker1.on('message', () => console.log('Worker 1 done'));
  worker2.on('message', () => console.log('Worker 2 done'));
  
  // 等待所有 Worker 完成
  Promise.all([
    new Promise((resolve) => worker1.on('exit', resolve)),
    new Promise((resolve) => worker2.on('exit', resolve))
  ]).then(() => {
    console.log('Sum:', sharedArray.reduce((a, b) => a + b, 0));
  });
} else {
  // Worker 线程：写入共享内存
  const { buffer, start, end } = workerData;
  const array = new Int32Array(buffer);
  
  for (let i = start; i < end; i++) {
    array[i] = i;
  }
  
  if (parentPort) {
    parentPort.postMessage('done');
  }
}
```

---

## 4. 内存管理

### 4.1 V8 内存模型

```typescript
// V8 内存分为新生代和老生代
// 新生代：存活时间短的对象，采用 Scavenge 算法
// 老生代：存活时间长的对象，采用 Mark-Sweep/Mark-Compact 算法

// 查看内存使用情况
console.log(process.memoryUsage());
/*
{
  rss: 30476288,        // 驻留集大小
  heapTotal: 5324800,   // 堆内存总量
  heapUsed: 2458256,    // 已使用堆内存
  external: 874592      // 外部内存（如 Buffer）
}
*/

// 手动触发垃圾回收（仅在调试模式下可用）
// node --expose-gc index.ts
// global.gc();
```

### 4.2 内存泄漏检测

```typescript
// 使用 heapdump 检测内存泄漏
import heapdump = require('heapdump');

// 在特定时间点生成堆快照
setInterval(() => {
  const snapshot = heapdump.writeSnapshot();
  console.log('Heap snapshot written to:', snapshot);
}, 60000);

// 使用 Chrome DevTools 分析堆快照
// 1. 启动应用：node --inspect index.ts
// 2. 打开 Chrome：chrome://inspect
// 3. 点击 inspect 进入 DevTools
// 4. 在 Memory 面板中获取堆快照
```

### 4.3 常见内存泄漏模式

```typescript
// 模式 1：全局变量
let leakedArray: number[] = [];

function addToGlobalArray() {
  leakedArray.push(Math.random()); // 不会被 GC 回收
}

// 模式 2：闭包
function createClosure() {
  const largeObject = new Array(1000000).fill('data');
  
  return function() {
    return largeObject.length; // largeObject 被闭包引用，不会被回收
  };
}

const closure = createClosure();

// 模式 3：事件监听器
const emitter = new EventEmitter();

function listener() {
  console.log('event');
}

emitter.on('event', listener);
// 如果 emitter 是全局的，listener 不会被回收
// 解决方案：emitter.removeListener('event', listener);

// 模式 4：定时器
setInterval(() => {
  console.log('tick');
}, 1000);
// 如果不清除，定时器回调不会被回收
// 解决方案：clearInterval(intervalId);
```

---

## 5. 流与管道

### 5.1 可读流

```typescript
import { Readable } from 'stream';

// 创建可读流
class Counter extends Readable {
  private count = 0;
  private max = 5;
  
  _read() {
    if (this.count >= this.max) {
      this.push(null); // 结束流
    } else {
      setTimeout(() => {
        this.push(`Item ${this.count++}`);
      }, 100);
    }
  }
}

const counter = new Counter();

counter.on('data', (chunk) => {
  console.log('Received:', chunk.toString());
});

counter.on('end', () => {
  console.log('Stream ended');
});
```

### 5.2 可写流

```typescript
import { Writable } from 'stream';

// 创建可写流
class ConsoleWriter extends Writable {
  _write(chunk: any, encoding: string, callback: (error?: Error | null) => void) {
    console.log('Writing:', chunk.toString());
    setTimeout(callback, 100);
  }
}

const writer = new ConsoleWriter();

writer.write('Hello');
writer.write('World');
writer.end('End');
```

### 5.3 双工流

```typescript
import { Duplex } from 'stream';

// 创建双工流
class TransformStream extends Duplex {
  _read() {
    // 实现读取逻辑
  }
  
  _write(chunk: any, encoding: string, callback: () => void) {
    // 处理写入数据
    const transformed = chunk.toString().toUpperCase();
    this.push(transformed);
    callback();
  }
}

const transform = new TransformStream();

transform.on('data', (chunk) => {
  console.log('Transformed:', chunk.toString());
});

transform.write('hello');
transform.write('world');
transform.end();
```

### 5.4 管道

```typescript
import * as fs from 'fs';
import { createGzip } from 'zlib';

// 文件压缩
const readStream = fs.createReadStream('./large-file.txt');
const gzipStream = createGzip();
const writeStream = fs.createWriteStream('./large-file.txt.gz');

readStream.pipe(gzipStream).pipe(writeStream);

writeStream.on('finish', () => {
  console.log('File compressed successfully');
});

// 错误处理
readStream.on('error', (err) => console.error('Read error:', err));
gzipStream.on('error', (err) => console.error('Gzip error:', err));
writeStream.on('error', (err) => console.error('Write error:', err));
```

### 5.5 backpressure 处理

```typescript
// 处理背压（数据生产速度大于消费速度）
const readable = fs.createReadStream('./large-file.txt');
const writable = fs.createWriteStream('./output.txt');

readable.on('data', (chunk) => {
  // 检查写入是否被阻塞
  if (!writable.write(chunk)) {
    readable.pause(); // 暂停读取
  }
});

writable.on('drain', () => {
  readable.resume(); // 恢复读取
});

// 使用管道自动处理背压
readable.pipe(writable);
```

---

## 6. 性能优化

### 6.1 性能监控

```typescript
// 使用 perf_hooks 监控性能
import { performance, PerformanceObserver } from 'perf_hooks';

// 监控事件循环延迟
const obs = new PerformanceObserver((list) => {
  const entries = list.getEntries();
  entries.forEach((entry) => {
    console.log(`Event loop delay: ${entry.duration.toFixed(2)}ms`);
  });
});

obs.observe({ entryTypes: ['measure', 'eventLoopDelay'] });

// 测量代码执行时间
performance.mark('start');

// 执行代码
heavyComputation();

performance.mark('end');
performance.measure('heavyComputation', 'start', 'end');
```

### 6.2 代码优化技巧

```typescript
// 优化前：频繁创建对象
function processItems(items: string[]) {
  return items.map((item) => {
    return {
      value: item,
      timestamp: Date.now(),
      processed: true
    };
  });
}

// 优化后：减少对象创建
function processItemsOptimized(items: string[]) {
  const result: { value: string; timestamp: number; processed: boolean }[] = [];
  const timestamp = Date.now();
  
  for (let i = 0; i < items.length; i++) {
    result.push({
      value: items[i],
      timestamp,
      processed: true
    });
  }
  
  return result;
}

// 优化前：使用 delete 删除对象属性
function removeProperty(obj: any, key: string) {
  delete obj[key];
}

// 优化后：设置为 undefined
function removePropertyOptimized(obj: any, key: string) {
  obj[key] = undefined;
}
```

### 6.3 缓存策略

```typescript
// 使用 Map 作为缓存
const cache = new Map<string, any>();

function getData(key: string): any {
  if (cache.has(key)) {
    return cache.get(key);
  }
  
  const data = fetchDataFromDatabase(key);
  cache.set(key, data);
  
  return data;
}

// 设置缓存过期
const cacheWithTTL = new Map<string, { data: any; expires: number }>();

function getDataWithTTL(key: string, ttl: number = 300000): any {
  const cached = cacheWithTTL.get(key);
  
  if (cached && Date.now() < cached.expires) {
    return cached.data;
  }
  
  const data = fetchDataFromDatabase(key);
  cacheWithTTL.set(key, {
    data,
    expires: Date.now() + ttl
  });
  
  return data;
}
```

---

## 7. 错误处理

### 7.1 全局错误处理

```typescript
// 未捕获异常
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  
  // 记录日志
  // 发送告警
  // 清理资源
  
  process.exit(1);
});

// 未处理的 Promise 拒绝
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  
  // 记录日志
  // 发送告警
  
  process.exit(1);
});

// Promise 拒绝处理
process.on('rejectionHandled', (promise) => {
  console.log('Rejection handled:', promise);
});
```

### 7.2 优雅关闭

```typescript
// 监听关闭信号
const shutdown = async (signal: string) => {
  console.log(`\nReceived ${signal} signal`);
  console.log('Starting graceful shutdown...');
  
  try {
    // 停止接受新请求
    server.close();
    
    // 等待正在处理的请求完成
    await waitForPendingRequests();
    
    // 关闭数据库连接
    await database.close();
    
    // 关闭消息队列连接
    await messageQueue.close();
    
    console.log('Graceful shutdown completed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
```

---

## 8. 调试

### 8.1 使用 Chrome DevTools

```bash
# 启动调试模式
node --inspect index.ts

# 或暂停在第一行
node --inspect-brk index.ts
```

### 8.2 使用 ndb

```bash
# 安装 ndb
npm install -g ndb

# 启动调试
ndb index.ts
```

### 8.3 使用 VS Code 调试

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Program",
      "program": "${workspaceFolder}/src/index.ts",
      "preLaunchTask": "tsc: build - tsconfig.json",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

---

## 9. 常见错误

### 9.1 事件循环阻塞

```typescript
// 错误：长时间运行的同步操作
function calculate() {
  let result = 0;
  for (let i = 0; i < 10000000000; i++) {
    result += i;
  }
  return result;
}

// 解决方案：使用 worker_threads
// 或使用 setImmediate 分批处理
function calculateInBatches(total: number, batchSize: number = 1000000) {
  let result = 0;
  let current = 0;
  
  function processBatch() {
    const end = Math.min(current + batchSize, total);
    
    for (let i = current; i < end; i++) {
      result += i;
    }
    
    current = end;
    
    if (current < total) {
      setImmediate(processBatch);
    } else {
      console.log('Result:', result);
    }
  }
  
  processBatch();
}
```

### 9.2 内存泄漏

```typescript
// 错误：全局缓存不断增长
const cache = new Map();

function handleRequest(data: any) {
  const key = generateKey(data);
  cache.set(key, data); // 永远不会被清理
}

// 解决方案：设置最大缓存大小或使用 TTL
const MAX_CACHE_SIZE = 1000;

function handleRequestOptimized(data: any) {
  const key = generateKey(data);
  
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  
  cache.set(key, data);
}
```

---

## 10. 面试题

### Q1: 什么是事件循环？有哪些阶段？

**A**: 事件循环是 Node.js 处理异步操作的机制，分为六个阶段：timers、pending callbacks、idle/prepare、poll、check、close callbacks。

### Q2: process.nextTick 和 setImmediate 有什么区别？

**A**: 
- `process.nextTick` 在当前操作完成后立即执行，属于 microtask
- `setImmediate` 在事件循环的 check 阶段执行，属于 macrotask

### Q3: 什么是背压（backpressure）？如何处理？

**A**: 背压是指数据生产速度大于消费速度时导致的内存溢出问题。可以通过暂停读取（`pause()`）和恢复读取（`resume()`）来处理，或者使用管道（`pipe()`）自动处理。

### Q4: 如何检测和解决内存泄漏？

**A**: 使用 Chrome DevTools 的 Memory 面板或 heapdump 库生成堆快照进行分析。常见的内存泄漏原因包括全局变量、闭包、未清除的事件监听器和定时器。

---

## 📚 推荐资源

- [Node.js 事件循环](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [Node.js 性能优化](https://nodejs.org/en/docs/guides/simple-profiling/)
- [Node.js Worker Threads](https://nodejs.org/docs/latest/api/worker_threads.html)

---

## 🔗 下一章

[05-Express.md](./05-Express.md)