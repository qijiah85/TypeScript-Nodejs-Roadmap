// Express 基础应用示例（TypeScript）
// 运行：npx tsx examples/express/basic-app.ts

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 结构化请求日志中间件
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

/**
 * 包装异步路由处理器：自动捕获 Promise 拒绝并转交错误中间件。
 * 避免每个 async handler 都写 try/catch，且防止未处理拒绝导致进程崩溃。
 */
const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

interface User {
  id: number;
  name: string;
  age: number;
}

// 内存态数据（演示用）；生产应使用数据库
const users: User[] = [
  { id: 1, name: '张三', age: 25 },
  { id: 2, name: '李四', age: 30 },
  { id: 3, name: '王五', age: 35 },
];

// 轻量输入校验：集中处理，避免脏数据写入
function validateUserBody(body: unknown): { name: string; age: number } {
  const { name, age } = (body ?? {}) as { name?: unknown; age?: unknown };
  if (typeof name !== 'string' || name.trim() === '') {
    throw new HttpError(400, 'name 必填且为非空字符串');
  }
  if (typeof age !== 'number' || !Number.isInteger(age) || age < 0) {
    throw new HttpError(400, 'age 必须为非负整数');
  }
  return { name: name.trim(), age };
}

/** 带 HTTP 状态码的错误类型，供错误中间件识别 */
class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

app.get('/', (_req, res) => {
  res.send('Hello, Express!');
});

app.get('/api/users', (_req, res) => {
  res.json(users);
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) throw new HttpError(404, '用户不存在');
  res.json(user);
});

app.post('/api/users', (req, res) => {
  const { name, age } = validateUserBody(req.body);
  const newUser: User = { id: Date.now(), name, age };
  users.push(newUser);
  res.status(201).json(newUser);
});

app.put('/api/users/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === Number(req.params.id));
  if (index === -1) throw new HttpError(404, '用户不存在');
  const { name, age } = validateUserBody(req.body);
  users[index] = { ...users[index], name, age };
  res.json(users[index]);
});

app.delete('/api/users/:id', (req, res) => {
  const index = users.findIndex((u) => u.id === Number(req.params.id));
  if (index === -1) throw new HttpError(404, '用户不存在');
  res.json(users.splice(index, 1)[0]);
});

// 异步路由：用 asyncHandler 包装，抛出的错误会自动进入错误中间件
app.get(
  '/api/users/:id/profile',
  asyncHandler(async (req, res) => {
    const user = users.find((u) => u.id === Number(req.params.id));
    if (!user) throw new HttpError(404, '用户不存在');
    // 模拟异步数据加载（如查询数据库或调用下游服务）
    const profile = await new Promise<{ user: User; verified: boolean }>(
      (resolve) => setTimeout(() => resolve({ user, verified: true }), 50),
    );
    res.json(profile);
  }),
);

// 404 处理（放在业务路由之后）
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: '页面不存在' });
});

// 集中式错误处理中间件（必须是 4 个参数）
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error((err as Error).stack ?? err);
  res.status(500).json({ error: '服务器内部错误' });
});

const server = app.listen(port, () => {
  console.log(`Express 服务器运行在 http://localhost:${port}`);
});

// 优雅关闭：停止接收新连接并等待在途请求结束
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    console.log(`收到 ${signal}，正在关闭服务器...`);
    server.close(() => process.exit(0));
  });
}
