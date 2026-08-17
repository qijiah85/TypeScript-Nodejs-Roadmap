# 第 5 章：Express

## 🎯 学习目标

- 掌握 Express 框架基础
- 理解中间件机制
- 掌握路由设计与参数处理
- 理解错误处理
- 掌握模板引擎与静态文件服务

---

## 1. Express 简介

### 1.1 什么是 Express

Express 是一个基于 Node.js 的轻量级 Web 框架，提供了简洁的 API 用于构建 Web 应用和 API。

### 1.2 核心特点

- **路由系统**：支持灵活的路由定义
- **中间件**：可插拔的中间件机制
- **模板引擎**：支持多种模板引擎
- **静态文件服务**：内置静态文件服务
- **扩展性**：丰富的第三方中间件

### 1.3 安装

```bash
npm install express
npm install --save-dev @types/express typescript ts-node
```

---

## 2. 基础应用

### 2.1 创建第一个 Express 应用

```typescript
import express from 'express';

const app = express();
const PORT = 3000;

// 根路由
app.get('/', (req, res) => {
  res.send('Hello, Express!');
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### 2.2 请求和响应对象

```typescript
app.get('/users', (req, res) => {
  // 请求对象
  console.log('Request method:', req.method);
  console.log('Request URL:', req.url);
  console.log('Request headers:', req.headers);
  console.log('Request query:', req.query);
  console.log('Request params:', req.params);

  // 响应对象
  res.status(200);
  res.setHeader('Content-Type', 'application/json');
  res.json({ message: 'Hello, Express!' });
});
```

---

## 3. 路由系统

### 3.1 路由定义

```typescript
// GET 请求
app.get('/api/users', (req, res) => {
  res.json([
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
  ]);
});

// POST 请求
app.post('/api/users', (req, res) => {
  const user = req.body;
  res.status(201).json({ ...user, id: Date.now() });
});

// PUT 请求
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const updatedUser = req.body;
  res.json({ id, ...updatedUser });
});

// DELETE 请求
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  res.json({ message: `User ${id} deleted` });
});
```

### 3.2 路由参数

```typescript
// 单个参数
app.get('/api/users/:id', (req, res) => {
  const { id } = req.params;
  res.json({ userId: id });
});

// 多个参数
app.get('/api/users/:userId/posts/:postId', (req, res) => {
  const { userId, postId } = req.params;
  res.json({ userId, postId });
});

// 查询参数
app.get('/api/users', (req, res) => {
  const { page, limit } = req.query;
  res.json({ page, limit });
});
```

### 3.3 路由组

```typescript
// 使用 express.Router() 创建路由组
const userRouter = express.Router();

userRouter.get('/', (req, res) => {
  res.json([{ id: 1, name: 'Alice' }]);
});

userRouter.post('/', (req, res) => {
  res.status(201).json(req.body);
});

userRouter.get('/:id', (req, res) => {
  res.json({ id: req.params.id });
});

// 注册路由组
app.use('/api/users', userRouter);
```

---

## 4. 中间件

### 4.1 中间件基础

```typescript
// 基础中间件
app.use((req, res, next) => {
  console.log('Request received:', new Date().toISOString());
  next(); // 调用下一个中间件
});

// 带路径的中间件
app.use('/api', (req, res, next) => {
  console.log('API request:', req.path);
  next();
});

// 多个中间件
app.use([middleware1, middleware2, middleware3]);
```

### 4.2 内置中间件

```typescript
// JSON 解析中间件
app.use(express.json());

// URL 编码解析中间件
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static('public'));

// 使用虚拟路径
app.use('/static', express.static('public'));
```

### 4.3 自定义中间件

```typescript
// 日志中间件
const logger = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  console.log(`${req.method} ${req.path} - ${req.ip}`);
  next();
};

app.use(logger);

// 认证中间件
const authenticate = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // 验证 token
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  req.user = decoded;
  next();
};

app.get('/api/protected', authenticate, (req, res) => {
  res.json({ message: 'Protected resource', user: req.user });
});
```

### 4.4 错误处理中间件

```typescript
// 错误处理中间件（必须有四个参数）
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error('Error:', err.message);

    res.status(500).json({
      error: err.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
    });
  },
);

// 自定义错误类
class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// 使用自定义错误
app.get('/api/users/:id', (req, res, next) => {
  const user = getUserById(req.params.id);

  if (!user) {
    return next(new AppError(404, 'User not found'));
  }

  res.json(user);
});
```

### 4.5 异步错误处理

Express 5.x 开始原生支持异步错误，但在 Express 4.x 中需要手动处理：

```typescript
// Express 4.x：使用 asyncHandler 包装
import asyncHandler from 'express-async-handler';

app.get(
  '/api/users/:id',
  asyncHandler(async (req, res) => {
    const user = await userService.findById(req.params.id);
    res.json(user);
  }),
);

// 或使用高阶函数自动传递错误
const asyncHandlerWrapper =
  (fn: express.RequestHandler) =>
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

// Express 5.x：原生支持，async/await 异常自动传递给错误处理中间件
// app.get('/api/users/:id', async (req, res) => { ... });
```

> **⚠️ 注意**：在 Express 4.x 中，如果在 async 路由处理器中抛出异常（如 `await` 的 Promise reject），Express 不会自动捕获。必须使用 `try/catch` 或 `asyncHandler` 包装器，否则会导致未处理的 Promise 拒绝。

---

## 5. 请求体解析

### 5.1 JSON 数据

```typescript
// 启用 JSON 解析
app.use(express.json());

app.post('/api/users', (req, res) => {
  const { name, email, age } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  res.status(201).json({ id: Date.now(), name, email, age });
});
```

### 5.2 表单数据

```typescript
// 启用 URL 编码解析
app.use(express.urlencoded({ extended: true }));

app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  res.json({ name, email });
});
```

### 5.3 文件上传

```bash
npm install multer
npm install --save-dev @types/multer
```

```typescript
import multer from 'multer';

// 配置文件存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// 单文件上传
app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({
    filename: req.file?.filename,
    path: req.file?.path,
  });
});

// 多文件上传
app.post('/api/uploads', upload.array('files', 5), (req, res) => {
  const files = req.files as Express.Multer.File[];
  res.json(
    files.map((file) => ({
      filename: file.filename,
      path: file.path,
    })),
  );
});
```

---

## 6. 模板引擎

### 6.1 配置 EJS

```bash
npm install ejs
```

```typescript
// 设置模板引擎
app.set('view engine', 'ejs');
app.set('views', './views');

// 渲染模板
app.get('/', (req, res) => {
  res.render('index', {
    title: 'Express App',
    users: [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ],
  });
});
```

### 6.2 EJS 模板示例

```ejs
<!-- views/index.ejs -->
<!DOCTYPE html>
<html>
<head>
  <title><%= title %></title>
</head>
<body>
  <h1>Welcome to <%= title %></h1>

  <ul>
    <% users.forEach(user => { %>
      <li><%= user.name %></li>
    <% }); %>
  </ul>
</body>
</html>
```

---

## 7. 静态文件服务

```typescript
// 基本静态文件服务
app.use(express.static('public'));

// 访问 http://localhost:3000/styles.css

// 使用虚拟路径前缀
app.use('/static', express.static('public'));

// 访问 http://localhost:3000/static/styles.css

// 多个静态目录
app.use(express.static('public'));
app.use(express.static('assets'));
```

---

## 8. 响应方法

```typescript
app.get('/response', (req, res) => {
  // 发送文本
  res.send('Hello, Express!');

  // 发送 JSON
  res.json({ message: 'Hello' });

  // 发送状态码
  res.status(201).send('Created');

  // 发送文件
  res.sendFile('./public/index.html');

  // 重定向
  res.redirect('/new-url');

  // 设置响应头
  res.set('Content-Type', 'application/json');

  // 下载文件
  res.download('./files/report.pdf');

  // 渲染模板
  res.render('index', { title: 'Hello' });
});
```

---

## 9. CORS

```bash
npm install cors
npm install --save-dev @types/cors
```

```typescript
import cors from 'cors';

// 启用 CORS（允许所有来源）
app.use(cors());

// 配置 CORS
app.use(
  cors({
    origin: 'https://example.com',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// 路由级别 CORS
app.get('/api/users', cors(), (req, res) => {
  res.json([{ id: 1, name: 'Alice' }]);
});
```

---

## 10. 安全

### 10.1 Helmet

```bash
npm install helmet
```

```typescript
import helmet from 'helmet';

// 启用安全头
app.use(helmet());

// 配置特定安全头
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  }),
);
```

### 10.2 限流

```bash
npm install express-rate-limit
```

```typescript
import rateLimit from 'express-rate-limit';

// 创建限流中间件
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: 100, // 最多 100 次请求
  message: 'Too many requests, please try again later',
});

// 应用限流
app.use('/api/', apiLimiter);
```

---

## 11. 常见错误

### 11.1 忘记调用 next()

```typescript
// 错误：中间件没有调用 next()
app.use((req, res, next) => {
  console.log('Middleware');
  // 忘记调用 next()，请求会挂起
});

// 正确：调用 next()
app.use((req, res, next) => {
  console.log('Middleware');
  next();
});
```

### 11.2 错误处理中间件位置错误

```typescript
// 错误：错误处理中间件应该放在所有路由之后
app.use(errorHandler); // 位置不对

app.get('/api/users', (req, res) => {
  throw new Error('Something went wrong');
});

// 正确：放在所有路由之后
app.get('/api/users', (req, res) => {
  throw new Error('Something went wrong');
});

app.use(errorHandler);
```

### 11.3 忘记解析请求体

```typescript
// 错误：没有解析 JSON 请求体
app.post('/api/users', (req, res) => {
  console.log(req.body); // undefined
});

// 正确：启用 JSON 解析中间件
app.use(express.json());

app.post('/api/users', (req, res) => {
  console.log(req.body); // 正常解析
});
```

---

## 12. 最佳实践

### 12.1 项目结构

```
src/
├── app.ts                  # Express 应用入口
├── server.ts               # HTTP 服务器启动
├── routes/
│   ├── index.ts            # 路由汇总
│   ├── user.routes.ts
│   └── auth.routes.ts
├── middleware/
│   ├── logger.ts
│   ├── auth.ts
│   └── error-handler.ts
├── controllers/
│   ├── user.controller.ts
│   └── auth.controller.ts
├── services/
│   ├── user.service.ts
│   └── auth.service.ts
├── models/
│   └── user.model.ts
├── utils/
│   └── app-error.ts
└── config/
    └── index.ts
```

### 12.2 中间件执行顺序

```typescript
// ✅ 推荐的中间件注册顺序
const app = express();

// 1. 安全相关（最先执行）
app.use(helmet());
app.use(cors());

// 2. 日志记录
app.use(logger);

// 3. 解析请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 4. 限流
app.use('/api/', apiLimiter);

// 5. 路由
app.use('/api/users', userRouter);
app.use('/api/auth', authRouter);

// 6. 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// 7. 错误处理（必须放在最后）
app.use(errorHandler);
```

### 12.3 生产环境检查清单

| 项目       | 说明                                          |
| ---------- | --------------------------------------------- |
| `NODE_ENV` | 设置为 `production`                           |
| 日志级别   | 生产环境使用 `warn`/`error`，避免敏感信息泄露 |
| 错误堆栈   | 生产环境不返回 `err.stack`                    |
| 请求体限制 | 设置合理的 `body-parser` 限制（如 10mb）      |
| 安全头     | 使用 Helmet 设置安全响应头                    |
| CORS       | 配置具体的允许域名，而非 `*`                  |
| 限流       | 对敏感接口（登录、注册）设置更严格的限流      |
| 依赖       | 定期更新依赖，修复安全漏洞                    |

---

## 13. 面试题

### Q1: Express 中间件的工作原理是什么？

**A**: 中间件是一个函数，接收 `req`、`res` 和 `next` 参数。中间件可以修改请求和响应对象，调用下一个中间件，或结束请求-响应循环。中间件按照注册顺序依次执行。

### Q2: Express 和 Koa 有什么区别？

**A**:

- Express 使用回调函数，Koa 使用 Promise
- Koa 的中间件采用洋葱模型，可以在请求前后执行代码
- Express 功能更全面，内置更多功能；Koa 更轻量，需要手动安装中间件

### Q3: 如何处理错误？

**A**: 使用错误处理中间件（四个参数），捕获同步和异步错误。可以创建自定义错误类来统一错误格式。

### Q4: 什么是 CORS？如何配置？

**A**: CORS（跨域资源共享）是浏览器的安全机制。可以使用 `cors` 中间件来配置允许的来源、方法和头部。

---

## 📚 推荐资源

- [Express 官方文档](https://expressjs.com/)
- [Express 中间件列表](https://expressjs.com/en/resources/middleware.html)
- [Express 最佳实践](https://expressjs.com/en/advanced/best-practice-security.html)

---

## 🔗 下一章

[06-NestJS.md](./06-NestJS.md)
