// Express 中间件示例（TypeScript）
// 运行：npx tsx examples/express/middleware.ts

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express';

// 扩展 Request 类型，为自定义属性提供类型支持
interface AuthedRequest extends Request {
  user?: { id: number; name: string };
}

const app = express();
const port = Number(process.env.PORT ?? 3000);

// 从环境变量读取令牌，避免硬编码密钥
const API_TOKEN = process.env.API_TOKEN ?? 'dev-only-token';

app.use(express.json());

// 1. 访问日志中间件：在响应结束时统计耗时
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// 2. 身份验证中间件
const authenticate = (
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void => {
  const token = req.headers.authorization;
  if (token === `Bearer ${API_TOKEN}`) {
    req.user = { id: 1, name: '张三' };
    next();
  } else {
    res.status(401).json({ error: '未授权' });
  }
};

// 3. 路由级中间件
app.get('/public', (_req, res) => {
  res.json({ message: '公开内容' });
});

app.get('/protected', authenticate, (req: AuthedRequest, res: Response) => {
  res.json({ message: '受保护内容', user: req.user });
});

// 4. 第三方中间件（生产建议启用，需安装对应依赖）：
//   import helmet from 'helmet';                 // 安全响应头
//   app.use(helmet());
//   import rateLimit from 'express-rate-limit';  // 限流，缓解暴力/爬虫
//   app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
//   import cors from 'cors';                      // 跨域
//   app.use(cors());

// 5. 404 处理
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: '页面不存在' });
});

// 6. 错误处理中间件（4 个参数）
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error((err as Error).stack ?? err);
  res.status(500).json({ error: (err as Error).message });
});

app.listen(port, () => {
  console.log(`中间件示例服务器运行在 http://localhost:${port}`);
});

// 测试命令:
// curl http://localhost:3000/public
// curl http://localhost:3000/protected                 -> 401
// curl -H "Authorization: Bearer dev-only-token" http://localhost:3000/protected
