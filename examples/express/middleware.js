// Express 中间件示例

const express = require('express');
const app = express();

// 1. 应用级中间件
app.use(express.json());

// 2. 自定义中间件: 日志记录
app.use((req, res, next) => {
  const start = Date.now();
  const { method, url } = req;
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${method} ${url} ${res.statusCode} ${duration}ms`);
  });
  
  next();
});

// 3. 自定义中间件: 身份验证
const authenticate = (req, res, next) => {
  const token = req.headers.authorization;
  
  if (token && token === 'Bearer secret-token') {
    req.user = { id: 1, name: '张三' };
    next();
  } else {
    res.status(401).json({ error: '未授权' });
  }
};

// 4. 路由级中间件
app.get('/public', (req, res) => {
  res.json({ message: '公开内容' });
});

app.get('/protected', authenticate, (req, res) => {
  res.json({ message: '受保护内容', user: req.user });
});

// 5. 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// 6. 404 处理
app.use((req, res) => {
  res.status(404).json({ error: '页面不存在' });
});

// 7. 第三方中间件示例 (需要安装)
// const helmet = require('helmet');
// app.use(helmet());

// const rateLimit = require('express-rate-limit');
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15分钟
//   max: 100 // 限制每个IP 100次请求
// });
// app.use('/api/', limiter);

// const cors = require('cors');
// app.use(cors());

app.listen(3000, () => {
  console.log('中间件示例服务器运行在 http://localhost:3000');
});

// 测试命令:
// curl http://localhost:3000/public
// curl http://localhost:3000/protected (返回 401)
// curl -H "Authorization: Bearer secret-token" http://localhost:3000/protected