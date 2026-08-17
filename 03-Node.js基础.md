# 第 3 章：Node.js 基础

## 🎯 学习目标

- 理解 Node.js 运行时原理
- 掌握 Node.js 核心模块
- 理解异步编程模型
- 掌握文件系统操作
- 掌握 HTTP 模块

---

## 1. Node.js 简介

### 1.1 什么是 Node.js

Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时，允许在服务器端运行 JavaScript 代码。

### 1.2 核心特点

- **单线程**：主线程是单线程的，避免了多线程锁问题
- **异步非阻塞**：使用事件循环处理异步操作
- **高性能**：基于事件驱动，适合 I/O 密集型应用
- **跨平台**：支持 Windows、macOS、Linux

### 1.3 安装验证

```bash
# 检查 Node.js 版本
node --version  # v20.x.x

# 检查 npm 版本
npm --version   # 10.x.x
```

---

## 2. 模块系统

### 2.1 CommonJS 模块

```javascript
// 导出模块
// utils.js
function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

module.exports = { add, subtract };

// 导入模块
// main.js
const { add, subtract } = require('./utils');

console.log(add(1, 2)); // 3
console.log(subtract(5, 3)); // 2
```

### 2.2 ES 模块

在 `package.json` 中启用：

```json
{
  "type": "module"
}
```

```javascript
// 导出模块
// utils.js
export function add(a, b) {
  return a + b;
}

export function subtract(a, b) {
  return a - b;
}

// 导入模块
// main.js
import { add, subtract } from './utils.js';

console.log(add(1, 2)); // 3
console.log(subtract(5, 3)); // 2
```

> **⚠️ 注意**：在 ES Modules 中，`__dirname` 和 `__filename` 不可直接使用。需要通过 `import.meta.url` 获取：
>
> ```typescript
> import { fileURLToPath } from 'url';
> import { dirname } from 'path';
>
> const __filename = fileURLToPath(import.meta.url);
> const __dirname = dirname(__filename);
> ```
>
> 另外，ES Modules 中所有导入路径必须包含文件扩展名（如 `./utils.js` 而非 `./utils`）。

### 2.3 CommonJS 与 ES Modules 混用

```typescript
// 在 TypeScript 中同时支持两种模块系统
// tsconfig.json
{
  "compilerOptions": {
    "module": "ESNext",       // 使用 ES Modules 语法
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true   // 允许 CJS/AMD 模块默认导入
  }
}

// 导入 CommonJS 模块
import express from 'express';  // esModuleInterop 使其可用

// 或使用 import() 动态导入
const express = await import('express');
```

### 2.4 模块加载机制

```javascript
// 内置模块
const fs = require('fs');
const path = require('path');

// 第三方模块
const express = require('express');

// 自定义模块
const utils = require('./utils');

// 查找顺序：
// 1. 内置模块（优先）
// 2. node_modules 目录
// 3. 自定义模块路径
```

---

## 3. 文件系统模块

### 3.1 同步文件操作

```typescript
import * as fs from 'fs';

// 读取文件
const content = fs.readFileSync('./package.json', 'utf-8');
console.log(content);

// 写入文件
fs.writeFileSync('./output.txt', 'Hello, Node.js!');

// 创建目录
fs.mkdirSync('./new-dir', { recursive: true });

// 删除文件
fs.unlinkSync('./output.txt');

// 删除目录
fs.rmdirSync('./new-dir');
```

### 3.2 异步文件操作

```typescript
import * as fs from 'fs';

// 异步读取文件
fs.readFile('./package.json', 'utf-8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }
  console.log(data);
});

// 异步写入文件
fs.writeFile('./output.txt', 'Hello, Node.js!', (err) => {
  if (err) {
    console.error('Error writing file:', err);
    return;
  }
  console.log('File written successfully');
});

// 异步创建目录
fs.mkdir('./new-dir', { recursive: true }, (err) => {
  if (err) {
    console.error('Error creating directory:', err);
    return;
  }
  console.log('Directory created');
});
```

### 3.3 Promise API

```typescript
import * as fs from 'fs/promises';

// 使用 Promise 读取文件
async function readFileAsync() {
  try {
    const content = await fs.readFile('./package.json', 'utf-8');
    console.log(content);
  } catch (err) {
    console.error('Error reading file:', err);
  }
}

readFileAsync();

// 使用 Promise 写入文件
async function writeFileAsync() {
  try {
    await fs.writeFile('./output.txt', 'Hello, Node.js!');
    console.log('File written successfully');
  } catch (err) {
    console.error('Error writing file:', err);
  }
}

writeFileAsync();
```

### 3.4 文件流

```typescript
import * as fs from 'fs';

// 读取流
const readStream = fs.createReadStream('./large-file.txt', 'utf-8');

readStream.on('data', (chunk) => {
  console.log(`Received ${chunk.length} bytes`);
});

readStream.on('end', () => {
  console.log('File read completed');
});

readStream.on('error', (err) => {
  console.error('Error reading file:', err);
});

// 写入流
const writeStream = fs.createWriteStream('./output.txt');

writeStream.write('Hello, ');
writeStream.write('Node.js!');
writeStream.end();

writeStream.on('finish', () => {
  console.log('File write completed');
});

// 管道流
const source = fs.createReadStream('./input.txt');
const destination = fs.createWriteStream('./output.txt');

source.pipe(destination);
```

---

## 4. 路径模块

```typescript
import * as path from 'path';

// 路径拼接
const fullPath = path.join(__dirname, 'src', 'index.ts');
console.log(fullPath);

// 获取绝对路径
const absolutePath = path.resolve('./src/index.ts');
console.log(absolutePath);

// 获取路径信息
const filePath = '/home/user/docs/report.pdf';

console.log(path.dirname(filePath)); // '/home/user/docs'
console.log(path.basename(filePath)); // 'report.pdf'
console.log(path.extname(filePath)); // '.pdf'
console.log(path.parse(filePath));
// { root: '/', dir: '/home/user/docs', base: 'report.pdf', ext: '.pdf', name: 'report' }

// 判断是否为绝对路径
console.log(path.isAbsolute(filePath)); // true
console.log(path.isAbsolute('./src')); // false
```

---

## 5. HTTP 模块

### 5.1 创建 HTTP 服务器

```typescript
import * as http from 'http';

const server = http.createServer((req, res) => {
  // 设置响应头
  res.writeHead(200, { 'Content-Type': 'text/plain' });

  // 发送响应
  res.end('Hello, Node.js HTTP Server!');
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### 5.2 处理不同请求

```typescript
import * as http from 'http';

const server = http.createServer((req, res) => {
  const { method, url } = req;

  res.setHeader('Content-Type', 'application/json');

  if (method === 'GET' && url === '/api/users') {
    res.writeHead(200);
    res.end(
      JSON.stringify([
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ]),
    );
  } else if (method === 'POST' && url === '/api/users') {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      const user = JSON.parse(body);
      res.writeHead(201);
      res.end(JSON.stringify({ ...user, id: Date.now() }));
    });
  } else {
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
```

### 5.3 创建 HTTP 客户端

```typescript
import * as http from 'http';

// 发送 GET 请求
http
  .get('http://localhost:3000/api/users', (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log(JSON.parse(data));
    });
  })
  .on('error', (err) => {
    console.error('Error:', err);
  });

// 发送 POST 请求
const postData = JSON.stringify({ name: 'Charlie' });

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/users',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
  },
};

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log(JSON.parse(data));
  });
});

req.write(postData);
req.end();
```

---

## 6. URL 模块

```typescript
import * as url from 'url';

const urlString = 'https://www.example.com:8080/path?query=value#hash';

// 解析 URL
const parsedUrl = url.parse(urlString);
console.log(parsedUrl);
/*
{
  protocol: 'https:',
  slashes: true,
  auth: null,
  host: 'www.example.com:8080',
  port: '8080',
  hostname: 'www.example.com',
  hash: '#hash',
  search: '?query=value',
  query: 'query=value',
  pathname: '/path',
  path: '/path?query=value',
  href: 'https://www.example.com:8080/path?query=value#hash'
}
*/

// 使用 URL 对象（推荐）
const myUrl = new URL(urlString);
console.log(myUrl.hostname); // 'www.example.com'
console.log(myUrl.pathname); // '/path'
console.log(myUrl.searchParams.get('query')); // 'value'

// 修改 URL
myUrl.searchParams.set('newParam', 'newValue');
console.log(myUrl.toString()); // 'https://www.example.com:8080/path?query=value&newParam=newValue#hash'
```

---

## 7. 进程管理

### 7.1 process 对象

```typescript
// 获取命令行参数
console.log('Arguments:', process.argv);

// 获取环境变量
console.log('Environment:', process.env.NODE_ENV);

// 获取进程 ID
console.log('Process ID:', process.pid);

// 获取当前工作目录
console.log('Current directory:', process.cwd());

// 退出进程
process.exit(0); // 正常退出
process.exit(1); // 错误退出
```

### 7.2 信号处理

```typescript
// 监听 SIGINT 信号（Ctrl+C）
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT signal');
  console.log('Cleaning up...');
  process.exit(0);
});

// 监听 SIGTERM 信号（kill 命令）
process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM signal');
  console.log('Cleaning up...');
  process.exit(0);
});

// 监听未捕获的异常
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// 监听未处理的 Promise 拒绝
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});
```

---

## 8. 异步编程

### 8.1 回调函数

```typescript
import * as fs from 'fs';

// 回调函数
fs.readFile('./package.json', 'utf-8', (err, data) => {
  if (err) {
    console.error('Error:', err);
    return;
  }

  // 嵌套回调（回调地狱）
  fs.writeFile('./copy.json', data, (err) => {
    if (err) {
      console.error('Error:', err);
      return;
    }
    console.log('File copied');
  });
});
```

### 8.2 Promise

```typescript
import * as fs from 'fs/promises';

// 使用 Promise 链式调用
fs.readFile('./package.json', 'utf-8')
  .then((data) => fs.writeFile('./copy.json', data))
  .then(() => console.log('File copied'))
  .catch((err) => console.error('Error:', err));

// Promise.all
Promise.all([
  fs.readFile('./file1.txt', 'utf-8'),
  fs.readFile('./file2.txt', 'utf-8'),
])
  .then(([content1, content2]) => {
    console.log('File 1:', content1);
    console.log('File 2:', content2);
  })
  .catch((err) => console.error('Error:', err));

// Promise.race
Promise.race([
  fs.readFile('./file1.txt', 'utf-8'),
  new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout')), 1000),
  ),
])
  .then((content) => console.log('Content:', content))
  .catch((err) => console.error('Error:', err));
```

### 8.3 async/await

```typescript
import * as fs from 'fs/promises';

// async/await
async function copyFile() {
  try {
    const data = await fs.readFile('./package.json', 'utf-8');
    await fs.writeFile('./copy.json', data);
    console.log('File copied');
  } catch (err) {
    console.error('Error:', err);
  }
}

copyFile();

// 并行执行
async function readFiles() {
  try {
    const [content1, content2] = await Promise.all([
      fs.readFile('./file1.txt', 'utf-8'),
      fs.readFile('./file2.txt', 'utf-8'),
    ]);

    console.log('File 1:', content1);
    console.log('File 2:', content2);
  } catch (err) {
    console.error('Error:', err);
  }
}

readFiles();
```

---

## 9. process.nextTick

`process.nextTick` 用于在当前操作完成后、事件循环的下一次轮询前立即执行回调。

```typescript
// process.nextTick 的执行优先级
console.log('start');

process.nextTick(() => {
  console.log('nextTick callback');
});

setTimeout(() => {
  console.log('setTimeout callback');
}, 0);

Promise.resolve().then(() => {
  console.log('Promise.then');
});

console.log('end');

// 输出顺序：
// start
// end
// nextTick callback（优先级最高，在所有微任务之前）
// Promise.then
// setTimeout callback
```

> **💡 提示**：`process.nextTick` 适合在以下场景使用：
>
> - 在事件循环继续之前执行需要高优先级的回调
> - 处理错误报告
> - 在构造函数中安全地调用用户定义的事件处理器
>
> 注意：过度使用 `process.nextTick` 会阻塞事件循环，导致 I/O 饥饿。

---

## 10. 事件模块

```typescript
import { EventEmitter } from 'events';

// 创建事件发射器
class MyEmitter extends EventEmitter {}

const emitter = new MyEmitter();

// 监听事件
emitter.on('greet', (name) => {
  console.log(`Hello, ${name}!`);
});

// 监听一次
emitter.once('greet', (name) => {
  console.log(`First time greeting: ${name}`);
});

// 触发事件
emitter.emit('greet', 'Alice'); // Hello, Alice! / First time greeting: Alice
emitter.emit('greet', 'Bob'); // Hello, Bob!

// 获取事件监听器数量
console.log('Listener count:', emitter.listenerCount('greet'));

// 移除事件监听器
const listener = (name: string) => {
  console.log(`Goodbye, ${name}!`);
};

emitter.on('bye', listener);
emitter.emit('bye', 'Alice'); // Goodbye, Alice!

emitter.removeListener('bye', listener);
emitter.emit('bye', 'Bob'); // 无输出
```

---

## 11. 常见错误

### 11.1 回调地狱

```typescript
// 错误：嵌套过深的回调
fs.readFile('./a.txt', (err, data1) => {
  fs.readFile('./b.txt', (err, data2) => {
    fs.readFile('./c.txt', (err, data3) => {
      // ... 继续嵌套
    });
  });
});

// 正确：使用 Promise 或 async/await
async function readAllFiles() {
  const [data1, data2, data3] = await Promise.all([
    fs.readFile('./a.txt', 'utf-8'),
    fs.readFile('./b.txt', 'utf-8'),
    fs.readFile('./c.txt', 'utf-8'),
  ]);
}
```

### 11.2 未处理的 Promise 拒绝

```typescript
// 错误：未处理的 Promise 拒绝
async function fetchData() {
  const data = await fetch('https://api.example.com');
  return data.json();
}

fetchData(); // 未处理的拒绝会导致进程崩溃

// 正确：添加错误处理
async function fetchData() {
  try {
    const data = await fetch('https://api.example.com');
    return data.json();
  } catch (err) {
    console.error('Error:', err);
  }
}

fetchData();
```

### 11.3 同步操作阻塞事件循环

```typescript
// 错误：长时间运行的同步操作
function heavyComputation() {
  let result = 0;
  for (let i = 0; i < 1000000000; i++) {
    result += i;
  }
  return result;
}

// 这会阻塞事件循环，导致无法处理其他请求

// 正确：使用 worker_threads 或分批处理
```

---

## 12. 最佳实践

### 12.1 模块系统选择

| 场景            | 推荐                                  | 说明                                          |
| --------------- | ------------------------------------- | --------------------------------------------- |
| 新项目          | ES Modules                            | Node.js 官方推荐，支持静态分析和 Tree Shaking |
| 兼容性要求高    | CommonJS                              | 生态成熟，所有库都支持                        |
| TypeScript 项目 | ES Modules 语法 + tsc 编译为 CommonJS | 兼顾开发体验和兼容性                          |

### 12.2 文件操作规范

```typescript
// ✅ 推荐：使用 fs/promises API
import * as fs from 'fs/promises';

async function processFile() {
  try {
    const content = await fs.readFile('./input.txt', 'utf-8');
    const result = await transformContent(content);
    await fs.writeFile('./output.txt', result);
  } catch (err) {
    console.error('File operation failed:', err);
  }
}

// ✅ 大文件操作：使用流，避免一次性加载到内存
const readStream = fs.createReadStream('./large-file.txt');
const writeStream = fs.createWriteStream('./output.txt');
readStream.pipe(writeStream);

// ⚠️ 避免：同步阻塞操作在生产环境中使用
// fs.readFileSync() 会阻塞事件循环
```

### 12.3 错误处理要点

1. **始终处理错误**：异步操作必须有 `.catch()` 或 `try/catch`
2. **使用 `process.on('unhandledRejection')`**：兜底捕获未处理的 Promise 拒绝
3. **使用 `process.on('uncaughtException')`**：捕获未处理的异常，记录日志后退出
4. **优雅关闭**：监听 `SIGINT`/`SIGTERM` 信号，清理资源后退出

---

## 13. 面试题

### Q1: Node.js 的事件循环是怎样的？

**A**: Node.js 的事件循环分为六个阶段：

1. **timers**：处理 setTimeout/setInterval 回调
2. **pending callbacks**：处理 I/O 回调
3. **idle, prepare**：内部使用
4. **poll**：等待新的 I/O 事件
5. **check**：处理 setImmediate 回调
6. **close callbacks**：处理关闭事件

### Q2: 什么是回调地狱？如何避免？

**A**: 回调地狱是指嵌套过深的回调函数，导致代码难以阅读和维护。可以使用 Promise、async/await 或第三方库（如 async.js）来避免。

### Q3: Node.js 的模块加载顺序是怎样的？

**A**: Node.js 按照以下顺序查找模块：

1. 内置模块（如 fs、path）
2. node_modules 目录
3. 自定义模块路径

### Q4: process.nextTick 和 setImmediate 有什么区别？

**A**:

- `process.nextTick`：在当前操作完成后立即执行回调，它独立于事件循环，不属于任何阶段。执行时机在所有微任务（Promise.then）之前，但在同步代码之后。
- `setImmediate`：在事件循环的 check 阶段执行，属于 macrotask。每次事件循环迭代中只会执行一次。
- 执行优先级：`process.nextTick` > Promise.then > `setImmediate`

> **⚠️ 注意**：`process.nextTick` 不是微任务（microtask），它有自己独立的执行队列。但它确实在 Promise 微任务之前执行。

---

## 📚 推荐资源

- [Node.js 官方文档](https://nodejs.org/docs/latest/api/)
- [Node.js 事件循环](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [Node.js 模块系统](https://nodejs.org/docs/latest/api/modules.html)

---

## 🔗 下一章

[04-Node.js高级.md](./04-Node.js高级.md)
